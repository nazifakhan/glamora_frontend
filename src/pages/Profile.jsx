import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Save, Trash2, UserRound } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { request } from '../services/api'
import PasswordField from '../components/PasswordField'
import './Profile.css'

function Profile() {
  const { token, user, updateUser, logout } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: user?.name || '', phone: '' })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deleteBusy, setDeleteBusy] = useState(false)

  useEffect(() => {
    let active = true
    request('/users/me', { token })
      .then((result) => { if (active) setForm({ name: result.user.name || '', phone: result.user.phone || '' }) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setSaved('')
    try {
      const result = await request('/users/me', { method: 'PUT', body: form, token })
      updateUser(result.user)
      setSaved('Your profile has been updated.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  async function deleteAccount(event) {
    event.preventDefault()
    setDeleteBusy(true)
    setDeleteError('')
    try {
      await request('/users/me', { method: 'DELETE', body: { password: deletePassword }, token })
      logout()
      navigate('/', { replace: true })
    } catch (requestError) {
      setDeleteError(requestError.message)
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <section className="store-page profile-page">
      <div className="store-page-heading"><span className="store-kicker">YOUR ACCOUNT</span><h1>My profile</h1><p>Keep your account details up to date.</p></div>
      <div className="profile-card"><div className="profile-card-heading"><span><UserRound size={20} /></span><div><h2>Personal details</h2><p>Your email address is used for order updates.</p></div></div>
        {loading ? <div className="store-loading">Loading your details…</div> : <form onSubmit={submit} className="profile-form">
          <label className="store-label">Full name<input className="store-input" required maxLength={100} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></label>
          <label className="store-label">Email address<input className="store-input" type="email" disabled value={user?.email || ''} /></label>
          <label className="store-label">Phone number<input className="store-input" type="tel" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} /></label>
          {error && <p className="store-inline-error" role="alert">{error}</p>}{saved && <p className="store-inline-success" role="status">{saved}</p>}
          <button className="store-button" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}<Save size={15} /></button>
        </form>}
      </div>
      <section className="profile-danger-zone" aria-labelledby="delete-account-heading">
        <div>
          <h2 id="delete-account-heading">Delete account</h2>
          <p>Remove your account, personal details, saved addresses, cart, wishlist and reviews. Order records are retained without your identity or shipping address.</p>
        </div>
        {!deleteOpen ? (
          <button className="profile-delete-button" type="button" onClick={() => setDeleteOpen(true)}><Trash2 size={15} />Delete account</button>
        ) : (
          <form className="profile-delete-form" onSubmit={deleteAccount}>
            <p>This action cannot be undone. Enter your current password to confirm.</p>
            <PasswordField label="Current password" className="store-label" inputClassName="store-input" autoComplete="current-password" required value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} />
            {deleteError && <p className="store-inline-error" role="alert">{deleteError}</p>}
            <div className="profile-delete-actions">
              <button className="profile-delete-button" type="submit" disabled={deleteBusy}>{deleteBusy ? 'Deleting…' : 'Permanently delete account'}</button>
              <button className="profile-delete-cancel" type="button" disabled={deleteBusy} onClick={() => { setDeleteOpen(false); setDeletePassword(''); setDeleteError('') }}>Cancel</button>
            </div>
          </form>
        )}
      </section>
    </section>
  )
}

export default Profile
