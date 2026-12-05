import { type Scenario, isValidScenario } from '../types/scenario';

// ---------------------------------------------------------------------------
// File format
// ---------------------------------------------------------------------------

interface ScenarioExport {
  version: 1;
  exportedAt: string;
  scenarios: Scenario[];
}

function isScenarioExport(value: unknown): value is ScenarioExport {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    obj.version === 1 &&
    typeof obj.exportedAt === 'string' &&
    Array.isArray(obj.scenarios)
  );
}

// ---------------------------------------------------------------------------
// File System Access API type augmentation
// (not yet in lib.dom.d.ts for all TS versions)
// ---------------------------------------------------------------------------

interface FilePickerAcceptType {
  description?: string;
  accept: Record<string, string[]>;
}

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: FilePickerAcceptType[];
  excludeAcceptAllOption?: boolean;
}

interface OpenFilePickerOptions {
  multiple?: boolean;
  types?: FilePickerAcceptType[];
  excludeAcceptAllOption?: boolean;
}

interface FileSystemWritableFileStream extends WritableStream {
  write(data: string | ArrayBuffer | ArrayBufferView | Blob): Promise<void>;
  close(): Promise<void>;
}

interface FileSystemFileHandle {
  createWritable(): Promise<FileSystemWritableFileStream>;
  getFile(): Promise<File>;
}

declare global {
  interface Window {
    showSaveFilePicker?(options?: SaveFilePickerOptions): Promise<FileSystemFileHandle>;
    showOpenFilePicker?(options?: OpenFilePickerOptions): Promise<FileSystemFileHandle[]>;
  }
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export async function exportScenariosToFile(scenarios: Scenario[]): Promise<void> {
  const payload: ScenarioExport = {
    version: 1,
    exportedAt: new Date().toISOString(),
    scenarios,
  };
  const json = JSON.stringify(payload, null, 2);

  if (typeof window.showSaveFilePicker === 'function') {
    // File System Access API — real OS file picker
    const handle = await window.showSaveFilePicker({
      suggestedName: 'scenarios.json',
      types: [{ description: 'JSON file', accept: { 'application/json': ['.json'] } }],
    });
    const writable = await handle.createWritable();
    await writable.write(json);
    await writable.close();
  } else {
    // Fallback for browsers without File System Access API (Firefox, Safari)
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scenarios.json';
    a.click();
    // Revoke later: revoking synchronously can cancel the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

// ---------------------------------------------------------------------------
// Import
// ---------------------------------------------------------------------------

export async function importScenariosFromFile(): Promise<Scenario[] | null> {
  let text: string;

  if (typeof window.showOpenFilePicker === 'function') {
    // File System Access API — real OS file picker
    const [handle] = await window.showOpenFilePicker({
      multiple: false,
      types: [{ description: 'JSON file', accept: { 'application/json': ['.json'] } }],
    });
    const file = await handle.getFile();
    text = await file.text();
  } else {
    // Fallback: hidden <input type="file">
    text = await new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) { reject(new Error('No file selected')); return; }
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
      };
      input.click();
    });
  }

  const invalid = new Error(
    'This file could not be read. Choose a scenarios file exported from Compound Growth.',
  );

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw invalid;
  }
  if (!isScenarioExport(parsed)) throw invalid;

  const valid = parsed.scenarios.filter(isValidScenario);
  if (valid.length === 0) {
    throw new Error('No valid scenarios were found in this file.');
  }
  return valid;
}
