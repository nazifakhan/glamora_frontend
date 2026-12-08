import { useEffect, useState } from 'react'
import { Check, Download, PackageCheck } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { request } from '../services/api'
import './PaymentSuccess.css'

function PaymentSuccess() {
  const { id } = useParams()
  const location = useLocation()
  const { token, user } = useAuth()
  const [order, setOrder] = useState(location.state?.order || null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(!location.state?.order)

  useEffect(() => {
    if (order) return
    let active = true
    request('/orders/my-orders', { token })
      .then((orders) => {
        const found = (orders || []).find((item) => item._id === id)
        if (active && found) setOrder(found)
        else if (active) setError('We could not find this order in your account.')
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id, order, token])

  if (loading) return <section className="store-page"><div className="store-loading">Confirming your order…</div></section>

  return (
    <section className="store-page payment-success-page">
      {error && <p className="store-error" role="alert">{error}</p>}
      <div className="payment-success-card">
        <div className="success-check"><Check size={32} strokeWidth={3} /></div>
        <p className="store-kicker">{order?.paymentStatus === 'paid' ? 'PAYMENT CONFIRMED' : 'ORDER RECEIVED'}</p>
        <h1>{order?.paymentStatus === 'paid' ? 'Thank you for your order!' : 'Your order is on its way to us.'}</h1>
        <p>{order?.paymentStatus === 'paid' ? 'Your payment has been confirmed securely.' : 'We’ll collect your payment when your order arrives.'}</p>
        {order && <div className="success-order-info"><span>Order ID</span><b>{order._id}</b><span>Amount</span><b>₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</b><span>Status</span><b className="order-status">{order.orderStatus}</b></div>}
        <div className="success-actions"><Link className="store-button" to="/orders"><PackageCheck size={15} /> Track my order</Link>{order && <Link className="store-button secondary" to={`/invoice/${order._id}`}><Download size={15} /> Invoice</Link>}</div>
      </div>
      <p className="success-email-note">{location.state?.emailSent === true
        ? `A confirmation has been sent to ${user?.email || 'your registered email'}.`
        : location.state?.emailSent === false
          ? 'Your order is confirmed, but we could not send the confirmation email. Please contact support.'
          : 'Your order confirmation is available in My Orders.'}</p>
    </section>
  )
}

export default PaymentSuccess
