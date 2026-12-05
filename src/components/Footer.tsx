export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-outline-variant/40 bg-background py-6">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs text-on-surface-variant">
          © {year}{' '}
          <a
            href="https://grapeslabs.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-on-surface underline-offset-4 hover:text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            Grapes Labs
          </a>
          . All rights reserved.
        </p>
      </div>
    </footer>
  );
}
