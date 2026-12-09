import { useState } from 'react'
import { ArrowRight, KeyRound, Mail, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import PasswordField from '../components/PasswordField'
import { useAuth } from '../context/useAuth'
import { requestPasswordReset, resetPassword, verifyPasswordResetCode } from '../services/api'
import './Login.css'

function ResetPassword() {
  const { logout } = useAuth()
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setConfirmation('')
    if (step === 'password' && password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setBusy(true)
    try {
      if (step === 'email') {
        const result = await requestPasswordReset(email.trim().toLowerCase())
        setStep('code')
        setConfirmation(result.message)
      } else if (step === 'code') {
        const result = await verifyPasswordResetCode({ email: email.trim().toLowerCase(), code })
        setResetToken(result.resetToken)
        setStep('password')
        setConfirmation(result.message)
      } else {
        const result = await resetPassword({ token: resetToken, password })
        logout()
        setStep('complete')
        setConfirmation(result.message)
      }
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  const stepContent = {
    email: {
      icon: <Mail size={21} />,
      title: 'Forgot your password?',
      intro: 'Enter your email and we’ll send you a verification code.',
      button: busy ? 'Sending code…' : 'Send verification code',
    },
    code: {
      icon: <ShieldCheck size={21} />,
      title: 'Verify your email',
      intro: `Enter the 6-digit code sent to ${email}. It expires in 10 minutes.`,
      button: busy ? 'Verifying code…' : 'Verify code',
    },
    password: {
      icon: <KeyRound size={21} />,
      title: 'Choose a new password',
      intro: 'Your email is verified. Create a new password for your account.',
      button: busy ? 'Updating password…' : 'Update password',
    },
  }
  const currentStep = stepContent[step]
  const resetComplete = step === 'complete'

  return (
    <section className="store-page auth-page">
      <div className="auth-card">
        <div className="auth-icon">{resetComplete ? <ShieldCheck size={21} /> : currentStep.icon}</div>
        <p className="store-kicker">{step === 'password' || resetComplete ? 'SECURE YOUR ACCOUNT' : 'ACCOUNT RECOVERY'}</p>
        <h1>{resetComplete ? 'Password updated' : currentStep.title}</h1>
        <p className="auth-intro">{resetComplete ? confirmation : currentStep.intro}</p>
        {resetComplete ? (
          <div className="auth-form">
            <Link className="store-button auth-submit auth-link-button" to="/login">Sign in<ArrowRight size={16} /></Link>
          </div>
        ) : (
          <form onSubmit={submit} className="auth-form">
            {step === 'email' && (
              <label className="store-label">Email address<input className="store-input" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
            )}
            {step === 'code' && (
              <>
                <label className="store-label">Verification code<input className="store-input" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter 6-digit code" /></label>
                <button className="auth-forgot-link auth-text-button" type="button" onClick={() => { setStep('email'); setCode(''); setError(''); setConfirmation('') }}>Change email address</button>
              </>
            )}
            {step === 'password' && (
              <>
                <PasswordField label="New password" className="store-label" inputClassName="store-input" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" />
                <PasswordField label="Confirm new password" className="store-label" inputClassName="store-input" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your new password again" />
              </>
            )}
            {error && <p className="store-inline-error" role="alert">{error}</p>}
            {confirmation && <p className="store-inline-success" role="status">{confirmation}</p>}
            <button className="store-button auth-submit" disabled={busy}>{currentStep.button}<ArrowRight size={16} /></button>
          </form>
        )}
        <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
      </div>
    </section>
  )
}

export default ResetPassword
