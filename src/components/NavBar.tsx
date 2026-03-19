import { NavLink } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useCurrency, CURRENCIES, type CurrencyCode } from '../contexts/CurrencyContext';

const LINKS = [
  { to: '/', label: 'Calculator' },
  { to: '/delay-penalty', label: 'Cost of Waiting' },
];

// teal-700 on white = 5.56:1 ✓ WCAG AA; teal-400 on gray-950 = 9.3:1 ✓
const ACTIVE_LINK_CLASS = 'border-teal-500 text-teal-700 dark:text-teal-400';
const INACTIVE_LINK_CLASS =
  'border-transparent text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100';

export function NavBar() {
  const { theme, toggleTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();

  return (
    <nav aria-label="Main navigation" className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">

        {/* Primary row — brand + right controls (always visible) */}
        <div className="flex items-center gap-4 sm:gap-8">
          {/* Brand */}
          <span className="shrink-0 py-3 text-sm font-semibold text-gray-900 sm:py-4 dark:text-gray-100">
            Compound{' '}
            <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
              Growth
            </span>
          </span>

          {/* Links — desktop only in this row */}
          <div className="hidden items-stretch gap-1 sm:flex">
            {LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `flex items-center border-b-2 px-3 py-4 text-sm font-medium transition-colors ${
                    isActive ? ACTIVE_LINK_CLASS : INACTIVE_LINK_CLASS
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>

          {/* Right side controls */}
          <div className="ml-auto flex items-center gap-2">
            {/* Currency selector */}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              aria-label="Select currency"
              className="cursor-pointer rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
            >
              {CURRENCIES.map(({ code, label }) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
            >
              {/* Sun icon — visible in dark mode */}
              <svg
                className="absolute h-4 w-4 opacity-0 transition-opacity duration-150 ease-in dark:opacity-100"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
              {/* Moon icon — visible in light mode */}
              <svg
                className="absolute h-4 w-4 opacity-100 transition-opacity duration-150 ease-in dark:opacity-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Links — mobile sub-nav row */}
        <div className="flex border-t border-gray-100 sm:hidden dark:border-gray-800/60">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex flex-1 items-center justify-center border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? ACTIVE_LINK_CLASS : INACTIVE_LINK_CLASS
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

      </div>
    </nav>
  );
}
