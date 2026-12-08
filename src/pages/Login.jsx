import { useState } from 'react'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import PasswordField from '../components/PasswordField'
import './Login.css'

function Login() {
  const { login, logout, token } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = await login({ email: email.trim(), password })
      if (result.user?.role === 'admin') {
        logout()
        navigate('/admin', { replace: true })
      } else {
        navigate(location.state?.from || '/', { replace: true })
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  if (token) return <section className="store-page"><div className="store-empty">You’re already signed in. <Link to="/profile">Go to your account</Link></div></section>

  return (
    <section className="store-page auth-page">
      <div className="auth-card">
        <div className="auth-icon"><LockKeyhole size={21} /></div>
        <p className="store-kicker">WELCOME BACK</p><h1>Sign in to Glamora</h1><p className="auth-intro">Your beauty favorites are waiting.</p>
        <form onSubmit={submit} className="auth-form">
          <label className="store-label">Email address<input className="store-input" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
          <PasswordField label="Password" className="store-label" inputClassName="store-input" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          <Link className="auth-forgot-link" to="/reset-password">Forgot Password?</Link>
          {error && <p className="store-inline-error" role="alert">{error}</p>}
          <button className="store-button auth-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}<ArrowRight size={16} /></button>
        </form>
        <p className="auth-switch">New to Glamora? <Link to="/register" state={location.state}>Create an account</Link></p>
        <p className="auth-guest-note">You can browse products without an account. Sign in is required for shopping bag, wishlist and orders.</p>
      </div>
      {location.state?.authRequired && <p className="login-required-notice" role="alert">Please log in to access this page.</p>}
    </section>
  )
}

export default Login
