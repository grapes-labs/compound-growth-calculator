#!/usr/bin/env node
/**
 * PostToolUse hook — fires after every Bash call.
 * When the command is `npm run build` and the build succeeded,
 * injects a context message that prompts Claude to create a git commit.
 *
 * Stdin shape (from Claude Code):
 *   { tool_name, tool_input: { command }, tool_response: { output, interrupted } }
 *
 * Stdout must be JSON with hookSpecificOutput.additionalContext to inject
 * text into the model context.
 */

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { raw += chunk; });
process.stdin.on('end', () => {
  try {
    const data = JSON.parse(raw);
    const command = data.tool_input?.command ?? '';
    const output  = data.tool_response?.output ?? '';

    // Only act on `npm run build` (exact or as part of a pipeline)
    if (!command.includes('npm run build')) {
      process.exit(0);
    }

    // Vite prints "✓ built in" on success; tsc errors never reach this line
    const buildSucceeded = output.includes('built in');
    if (!buildSucceeded) {
      process.exit(0);
    }

    // Inject instruction into Claude's context
    const result = {
      hookSpecificOutput: {
        hookEventName: 'PostToolUse',
        additionalContext:
          'Build succeeded. Please now:\n' +
          '1. Run `git status` to see what changed.\n' +
          '2. Run `git diff` to review the diff.\n' +
          '3. Stage all relevant modified files.\n' +
          '4. Create a descriptive commit message summarising what changed and why.\n' +
          'Do this automatically without waiting for further instruction.',
      },
    };

    process.stdout.write(JSON.stringify(result));
    process.exit(0);
  } catch {
    // Never block Claude on a hook error
    process.exit(0);
  }
});
