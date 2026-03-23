export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-outline-variant/40 bg-background py-6">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs text-on-surface-variant">
          © {year} Compound Growth. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
