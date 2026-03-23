export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-gray-200 bg-white py-6 dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs text-gray-400 dark:text-gray-600">
          © {year} Compound Growth. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
