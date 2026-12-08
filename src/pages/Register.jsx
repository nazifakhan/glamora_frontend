import { useState } from 'react'
import { ArrowRight, UserRoundPlus } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import PasswordField from '../components/PasswordField'
import './Register.css'

function Register() {
  const { register, token } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setConfirmation('')
    setBusy(true)
    try {
      const result = await register({ ...form, name: form.name.trim(), email: form.email.trim().toLowerCase() })
      setConfirmation(result.emailSent ? 'Your account is ready. A confirmation email has been sent.' : 'Your account is ready. Email delivery is not configured on the server yet.')
      window.setTimeout(() => navigate(location.state?.from || '/', { replace: true }), 1400)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  if (token) return <section className="store-page"><div className="store-empty">You already have a Glamora account. <Link to="/profile">View your account</Link></div></section>

  return (
    <section className="store-page auth-page">
      <div className="auth-card register-card">
        <div className="auth-icon"><UserRoundPlus size={21} /></div>
        <p className="store-kicker">YOUR BEAUTY JOURNEY STARTS HERE</p><h1>Create your account</h1><p className="auth-intro">Save favorites, check out faster and follow your orders.</p>
        <form onSubmit={submit} className="auth-form">
          <label className="store-label">Full name<input className="store-input" name="name" autoComplete="name" required maxLength={100} value={form.name} onChange={update} placeholder="Your name" /></label>
          <label className="store-label">Email address<input className="store-input" type="email" name="email" autoComplete="email" required value={form.email} onChange={update} placeholder="you@example.com" /></label>
          <label className="store-label">Phone number <span className="optional-label">Optional</span><input className="store-input" type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={update} placeholder="Your phone number" /></label>
          <PasswordField label="Password" className="store-label" inputClassName="store-input" name="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={update} placeholder="At least 8 characters" />
          {error && <p className="store-inline-error" role="alert">{error}</p>}
          {confirmation && <p className="store-inline-success" role="status">{confirmation}</p>}
          <button className="store-button auth-submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}<ArrowRight size={16} /></button>
        </form>
        <p className="auth-switch">Already with us? <Link to="/login" state={location.state}>Sign in</Link></p>
      </div>
    </section>
  )
}

export default Register
