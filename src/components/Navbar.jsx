import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/useTheme'
import './Navbar.css'

function Navbar({ user, onSignOut }) {
  const { theme, toggleTheme } = useTheme()
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Admin'

  return (
    <header className="topbar">
      <div className="topbar-context"><span className="topbar-dot" /> Store management <span className="topbar-separator">/</span> Admin panel</div>
      <div className="topbar-actions">
        <button className="theme-control" onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
        </button>
        <span className="store-status"><span /> Store online</span>
        <span className="topbar-divider" />
        <button className="profile-button" onClick={onSignOut} title="Sign out">
          <span className="avatar">{firstName.slice(0, 1).toUpperCase()}</span>
          <span className="profile-name">{firstName}<small>Administrator</small></span>
          <span className="profile-chevron">⌄</span>
        </button>
      </div>
    </header>
  )
}

export default Navbar
