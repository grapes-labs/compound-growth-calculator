import { Link, NavLink } from 'react-router-dom';
import { useCurrency, CURRENCIES, type CurrencyCode } from '../contexts/CurrencyContext';

const LINKS = [
  { to: '/', label: 'Calculator' },
  { to: '/delay-penalty', label: 'Cost of Waiting' },
];

const ACTIVE_CLASS =
  'border-primary text-primary';
const INACTIVE_CLASS =
  'border-transparent text-on-surface-variant hover:text-primary hover:border-primary/50';

export function NavBar() {
  const { currency, setCurrency } = useCurrency();

  return (
    <>
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:left-4 focus:top-4 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-on-primary"
    >
      Skip to main content
    </a>
    <nav
      aria-label="Main navigation"
      className="border-b border-outline-variant/40 bg-background"
    >
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">

        {/* Primary row */}
        <div className="flex items-center gap-4 sm:gap-8">
          {/* Brand */}
          <Link
            to="/"
            aria-label="Compound Growth home"
            className="flex shrink-0 items-center gap-2 rounded py-3 font-headline text-sm font-bold tracking-tight text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:py-4"
          >
            <img src="/favicon.svg" alt="" aria-hidden="true" width={24} height={24} className="h-6 w-6" />
            <span>
              Compound{' '}
              <span className="text-on-surface">Growth</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden items-stretch gap-1 sm:flex">
            {LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `flex items-center border-b-2 px-3 py-4 text-sm font-medium transition-colors ${
                    isActive ? ACTIVE_CLASS : INACTIVE_CLASS
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>

          {/* Currency selector */}
          <div className="ml-auto flex items-center gap-2">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              aria-label="Select currency"
              className="cursor-pointer rounded-lg border border-outline-variant bg-surface-container px-2 py-1.5 text-xs font-medium text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {CURRENCIES.map(({ code, label }) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile sub-nav */}
        <div className="flex border-t border-outline-variant/30 sm:hidden">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex flex-1 items-center justify-center border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? ACTIVE_CLASS : INACTIVE_CLASS
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

      </div>
    </nav>
    </>
  );
}
