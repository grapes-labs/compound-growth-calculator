import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'Calculator' },
  { to: '/delay-penalty', label: 'Cost of Waiting' },
];

export function NavBar() {
  return (
    <nav aria-label="Main navigation" className="border-b border-gray-800 bg-gray-950">
      <div className="mx-auto flex max-w-screen-xl items-center gap-8 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <span className="py-4 text-sm font-semibold text-gray-100">
          Compound{' '}
          <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
            Growth
          </span>
        </span>

        {/* Links */}
        <div className="flex items-stretch gap-1">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center border-b-2 px-3 py-4 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-teal-500 text-teal-400'
                    : 'border-transparent text-gray-400 hover:text-gray-100'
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
