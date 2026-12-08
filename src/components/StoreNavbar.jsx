import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Heart, LogOut, Menu, Search, ShoppingBag, Sun, Moon, UserRound, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { useTheme } from '../context/useTheme'
import { getResource } from '../services/api'
import './StoreNavbar.css'

function StoreNavbar() {
  const { user, token, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [cartCount, setCartCount] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    let active = true
    if (!token) {
      return undefined
    }

    getResource('/cart', token)
      .then((cart) => {
        if (active) setCartCount((cart.items || []).reduce((sum, item) => sum + item.quantity, 0))
      })
      .catch(() => {
        if (active) setCartCount(0)
      })

    const updateCount = () => {
      getResource('/cart', token)
        .then((cart) => {
          if (active) setCartCount((cart.items || []).reduce((sum, item) => sum + item.quantity, 0))
        })
        .catch(() => {
          if (active) setCartCount(0)
        })
    }
    window.addEventListener('glamora-cart-updated', updateCount)
    return () => {
      active = false
      window.removeEventListener('glamora-cart-updated', updateCount)
    }
  }, [token])

  function search(event) {
    event.preventDefault()
    navigate(`/products${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
    setMenuOpen(false)
  }

  function signOut() {
    logout()
    navigate('/')
  }

  const navLinks = [
    ['Home', '/'],
    ['Shop', '/products'],
    ['Categories', '/categories'],
    ['Brands', '/brands'],
    ['My orders', '/orders'],
    [user ? 'My account' : 'Sign in', user ? '/profile' : '/login'],
  ]

  return (
    <header className="store-header">
      <div className="store-announcement">A little beauty, delivered with love <span>·</span> Free shipping on orders over ₹999</div>
      <div className="store-nav-wrap">
        <Link className="store-logo" to="/" aria-label="Glamora home">
          <span className="store-logo-mark">✿</span>
          <span>Glamora<small>BEAUTY REDEFINED</small></span>
        </Link>
        <button className="store-menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav className={`store-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {navLinks.map(([label, path]) => (
            <NavLink key={path} to={path} end={path === '/'} className={path === '/login' || path === '/profile' ? 'store-mobile-account' : undefined} onClick={() => setMenuOpen(false)}>{label}</NavLink>
          ))}
        </nav>
        <form className="store-search" onSubmit={search} role="search">
          <Search size={16} aria-hidden="true" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search makeup..." aria-label="Search products" />
          <button type="submit" aria-label="Submit search"><Search size={15} /></button>
        </form>
        <div className="store-actions">
          <button className="store-icon-button" onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <Link className="store-icon-button" to={token ? '/wishlist' : '/login'} state={token ? undefined : { from: '/wishlist', authRequired: true }} aria-label="Wishlist"><Heart size={18} /></Link>
          <Link className="store-icon-button bag-button" to={token ? '/cart' : '/login'} state={token ? undefined : { from: '/cart', authRequired: true }} aria-label="Shopping bag">
            <ShoppingBag size={18} />{token && cartCount > 0 && <span className="store-badge">{cartCount}</span>}
          </Link>
          {user ? (
            <>
              <Link className="store-account-button" to="/profile" aria-label="My profile">
                <UserRound size={17} /><span>{user.name?.split(/\s+/)[0] || 'Account'}</span>
              </Link>
              <button className="store-icon-button store-logout-button" onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
            </>
          ) : (
            <Link className="store-account-button" to="/login"><UserRound size={17} /><span>Sign in</span></Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default StoreNavbar
