import { useEffect, useState } from 'react'
import { ArrowLeft, Download } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { request } from '../services/api'
import './Invoice.css'

function Invoice() {
  const { id } = useParams()
  const { token, user } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    request('/orders/my-orders', { token })
      .then((orders) => {
        const found = (orders || []).find((item) => item._id === id)
        if (active && found) setOrder(found)
        else if (active) setError('This order could not be found in your account.')
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id, token])

  if (loading) return <section className="store-page"><div className="store-loading">Preparing your invoice…</div></section>
  if (error || !order) return <section className="store-page"><p className="store-error">{error || 'Invoice not found.'}</p><Link to="/orders" className="store-button"><ArrowLeft size={14} /> Back to orders</Link></section>

  const address = order.shippingAddress || {}
  const subtotal = Number(order.subtotal || 0)
  const discount = Number(order.discount || 0)
  const shipping = Number(order.shippingCharge || 0)

  return (
    <section className="store-page invoice-page">
      <div className="invoice-toolbar"><Link to="/orders"><ArrowLeft size={14} /> Back to orders</Link><button className="store-button" onClick={() => window.print()}><Download size={15} /> Download / Print invoice</button></div>
      <article className="invoice-sheet">
        <header className="invoice-header"><div><div className="invoice-logo"><span>✿</span> Glamora</div><p>Beauty redefined</p></div><div className="invoice-heading"><span>INVOICE</span><b>#{order._id.slice(-10).toUpperCase()}</b><small>{new Date(order.createdAt).toLocaleDateString()}</small></div></header>
        <div className="invoice-parties"><div><span>BILLED TO</span><b>{address.name || user?.name}</b><p>{user?.email}</p><p>{address.phone || user?.phone}</p></div><div><span>SHIPPING ADDRESS</span><b>{address.name}</b><p>{address.street}</p><p>{[address.city, address.state, address.pincode].filter(Boolean).join(', ')}</p></div></div>
        <div className="invoice-table-wrap"><table className="invoice-table"><thead><tr><th>Product</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>{order.items?.map((item, index) => <tr key={`${item.product?._id || item.name}-${index}`}><td>{item.name}{item.shade && <small>Shade: {item.shade}</small>}</td><td>{item.quantity}</td><td>₹{Number(item.price).toLocaleString('en-IN')}</td><td>₹{(item.quantity * item.price).toLocaleString('en-IN')}</td></tr>)}</tbody></table></div>
        <div className="invoice-bottom"><div className="invoice-payment"><span>PAYMENT METHOD</span><b>{order.paymentMethod || 'Cash on delivery'}</b><span>PAYMENT STATUS</span><b className="invoice-payment-status">{order.paymentStatus}</b>{order.paidAt && <><span>PAID DATE</span><b>{new Date(order.paidAt).toLocaleDateString()}</b></>}</div><div className="invoice-totals"><p><span>Subtotal</span><b>₹{subtotal.toLocaleString('en-IN')}</b></p><p><span>Discount</span><b>− ₹{discount.toLocaleString('en-IN')}</b></p><p><span>Shipping</span><b>₹{shipping.toLocaleString('en-IN')}</b></p><p className="invoice-total"><span>Final amount</span><b>₹{Number(order.totalAmount).toLocaleString('en-IN')}</b></p></div></div>
        <footer className="invoice-thanks">Thank you for shopping with Glamora <span>♥</span><small>For help with your order, contact customer support.</small></footer>
      </article>
    </section>
  )
}

export default Invoice
