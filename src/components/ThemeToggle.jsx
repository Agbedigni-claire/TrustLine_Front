import { useTheme } from '../lib/theme.jsx'
import { IconSun, IconMoon } from '../lib/icons.jsx'

export default function ThemeToggle({ className = '' }) {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={toggle}
      aria-label={dark ? 'Activer le mode clair' : 'Activer le mode sombre'}
      title={dark ? 'Mode clair' : 'Mode sombre'}
    >
      <span className="theme-toggle-track">
        <span className="theme-toggle-thumb">
          {dark ? <IconMoon /> : <IconSun />}
        </span>
      </span>
    </button>
  )
}
