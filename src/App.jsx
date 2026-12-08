import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import AdminDashboard from './admin/AdminDashboard'
import './App.css'
import { login } from './services/api'
import AdminNavbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import StoreNavbar from './components/StoreNavbar'
import StoreFooter from './components/StoreFooter'
import Chatbot from './components/Chatbot'
import PasswordField from './components/PasswordField'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetails from './pages/ProductDetails'
import Categories from './pages/Categories'
import Brands from './pages/Brands'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import Register from './pages/Register'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'
import Checkout from './pages/Checkout'
import PaymentSuccess from './pages/PaymentSuccess'
import Invoice from './pages/Invoice'
import MyOrders from './pages/MyOrders'
import Profile from './pages/Profile'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import { ThemeProvider } from './context/ThemeContext'

const sectionPaths = {
  Dashboard: '/admin/dashboard',
  Category: '/admin/categories',
  Brand: '/admin/brands',
  Product: '/admin/products',
  Coupon: '/admin/coupons',
  Banner: '/admin/banners',
  Order: '/admin/orders',
  Payment: '/admin/payments',
  Review: '/admin/reviews',
  User: '/admin/users',
}

function sectionFromPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return Object.entries(sectionPaths).find(([, route]) => route === path)?.[0] || null
}

function readAdminSession() {
  try {
    return JSON.parse(sessionStorage.getItem('glamora-admin') || 'null')
  } catch {
    return null
  }
}

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const session = await login({ email: email.trim(), password })
      if (session.user?.role !== 'admin') throw new Error('This account does not have administrator access.')
      sessionStorage.setItem('glamora-admin', JSON.stringify(session))
      onLogin(session)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-mark">G</div>
        <p className="eyebrow">GLAMORA · BEAUTY REDEFINED</p>
        <h1>Welcome back</h1>
        <p className="login-description">Sign in with your administrator account to manage your store.</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>Email address<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" /></label>
          <PasswordField label="Password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary login-submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in to admin'}<span aria-hidden="true">→</span></button>
        </form>
        <p className="login-footnote">Administrator access is verified securely by the store API.</p>
      </section>
    </main>
  )
}

function AdminPortal() {
  const [session, setSession] = useState(readAdminSession)
  const navigate = useNavigate()
  const location = useLocation()
  const activeSection = sectionFromPath(location.pathname) || 'Dashboard'

  useEffect(() => {
    if (location.pathname === '/admin' || !sectionFromPath(location.pathname)) navigate('/admin/dashboard', { replace: true })
  }, [location.pathname, navigate])

  function signOut() {
    sessionStorage.removeItem('glamora-admin')
    setSession(null)
    navigate('/admin', { replace: true })
  }

  if (!session?.token || session.user?.role !== 'admin') return <AdminLogin onLogin={setSession} />

  return (
    <div className="admin-shell">
      <Sidebar activeSection={activeSection} onNavigate={(section) => navigate(sectionPaths[section])} />
      <div className="workspace">
        <AdminNavbar user={session.user} onSignOut={signOut} />
        <AdminDashboard activeSection={activeSection} token={session.token} onNavigate={(section) => navigate(sectionPaths[section])} />
      </div>
    </div>
  )
}

function RequireCustomer({ children }) {
  const { token } = useAuth()
  const location = useLocation()
  const from = `${location.pathname}${location.search}${location.hash}`
  return token ? children : <Navigate to="/login" replace state={{ from, authRequired: true }} />
}

function Storefront() {
  return (
    <div className="store-shell">
      <StoreNavbar />
      <main className="store-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<RequireCustomer><Cart /></RequireCustomer>} />
          <Route path="/wishlist" element={<RequireCustomer><Wishlist /></RequireCustomer>} />
          <Route path="/checkout" element={<RequireCustomer><Checkout /></RequireCustomer>} />
          <Route path="/payment-success/:id" element={<RequireCustomer><PaymentSuccess /></RequireCustomer>} />
          <Route path="/orders" element={<RequireCustomer><MyOrders /></RequireCustomer>} />
          <Route path="/invoice/:id" element={<RequireCustomer><Invoice /></RequireCustomer>} />
          <Route path="/profile" element={<RequireCustomer><Profile /></RequireCustomer>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <StoreFooter />
      <Chatbot />
    </div>
  )
}

function ApplicationRoutes() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminPortal />} />
      <Route path="/*" element={<Storefront />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ApplicationRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App
