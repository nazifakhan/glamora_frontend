import { useState } from 'react'
import { ArrowRight, KeyRound, Mail } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import PasswordField from '../components/PasswordField'
import { useAuth } from '../context/useAuth'
import { requestPasswordReset, resetPassword } from '../services/api'
import './Login.css'

function ResetPassword() {
  const { logout } = useAuth()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setConfirmation('')
    if (token && password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setBusy(true)
    try {
      const result = token
        ? await resetPassword({ token, password })
        : await requestPasswordReset(email.trim().toLowerCase())
      if (token) logout()
      setConfirmation(result.message)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const resetComplete = Boolean(token && confirmation)

  return (
    <section className="store-page auth-page">
      <div className="auth-card">
        <div className="auth-icon">{token ? <KeyRound size={21} /> : <Mail size={21} />}</div>
        <p className="store-kicker">{token ? 'SECURE YOUR ACCOUNT' : 'ACCOUNT RECOVERY'}</p>
        <h1>{token ? 'Choose a new password' : 'Forgot your password?'}</h1>
        <p className="auth-intro">
          {token
            ? 'Create a new password for your Glamora account.'
            : 'Enter your email and we’ll send you a password reset link.'}
        </p>
        {resetComplete ? (
          <div className="auth-form">
            <p className="store-inline-success" role="status">{confirmation}</p>
            <Link className="store-button auth-submit auth-link-button" to="/login">Sign in<ArrowRight size={16} /></Link>
          </div>
        ) : (
          <form onSubmit={submit} className="auth-form">
            {token ? (
              <>
                <PasswordField label="New password" className="store-label" inputClassName="store-input" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" />
                <PasswordField label="Confirm new password" className="store-label" inputClassName="store-input" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your new password again" />
              </>
            ) : (
              <label className="store-label">Email address<input className="store-input" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
            )}
            {error && <p className="store-inline-error" role="alert">{error}</p>}
            {confirmation && <p className="store-inline-success" role="status">{confirmation}</p>}
            <button className="store-button auth-submit" disabled={busy}>{busy ? (token ? 'Updating password…' : 'Sending link…') : (token ? 'Update password' : 'Send reset link')}<ArrowRight size={16} /></button>
          </form>
        )}
        {token && error && <p className="auth-reset-note"><Link to="/reset-password" onClick={() => { setError(''); setConfirmation('') }}>Request a new reset link</Link></p>}
        <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
      </div>
    </section>
  )
}

export default ResetPassword
