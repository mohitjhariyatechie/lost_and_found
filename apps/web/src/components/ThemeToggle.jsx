import { useTheme } from '../features/theme/ThemeContext.jsx';

const SunIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="12" r="4.5" />
    <path strokeLinecap="round" d="M12 2.75v2.5M12 18.75v2.5M21.25 12h-2.5M5.25 12h-2.5M18.54 5.46l-1.77 1.77M7.23 16.77l-1.77 1.77M18.54 18.54l-1.77-1.77M7.23 7.23L5.46 5.46" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20 14.5A7.5 7.5 0 0 1 9.5 4 8.25 8.25 0 1 0 20 14.5Z"
    />
  </svg>
);

export const ThemeToggle = ({ compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={compact ? 'btn-ghost px-3' : 'btn-secondary'}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surfaceAlt text-text">
        {isDark ? <SunIcon /> : <MoonIcon />}
      </span>
      {!compact ? <span>{isDark ? 'Light mode' : 'Dark mode'}</span> : null}
    </button>
  );
};
