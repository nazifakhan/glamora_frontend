import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ShieldCheck, Tag, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { request } from '../services/api'
import './Checkout.css'

const addressFields = [
  ['name', 'Full name', 'text', 'name'],
  ['phone', 'Phone number', 'tel', 'tel'],
  ['street', 'Street address', 'text', 'street-address'],
  ['city', 'City', 'text', 'address-level2'],
  ['state', 'State', 'text', 'address-level1'],
  ['pincode', 'PIN code', 'text', 'postal-code'],
]

function Checkout() {
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [cart, setCart] = useState({ items: [], totalAmount: 0 })
  const [coupons, setCoupons] = useState([])
  const [couponsLoading, setCouponsLoading] = useState(true)
  const [selectedCoupon, setSelectedCoupon] = useState('')
  const [couponError, setCouponError] = useState('')
  const [address, setAddress] = useState({ name: user?.name || '', phone: '', street: '', city: '', state: '', pincode: '' })
  const [savedAddress, setSavedAddress] = useState(null)
  const [editingAddress, setEditingAddress] = useState(false)
  const [addressConfirmed, setAddressConfirmed] = useState(false)
  const [addressLoading, setAddressLoading] = useState(true)
  const [addressLoadError, setAddressLoadError] = useState('')
  const [method, setMethod] = useState('COD')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    request('/cart', { token })
      .then((data) => { if (active) setCart(data) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    request('/coupons/available', { token })
      .then((data) => { if (active) setCoupons(data) })
      .catch((requestError) => { if (active) setCouponError(requestError.message) })
      .finally(() => { if (active) setCouponsLoading(false) })
    request('/users/me/address', { token })
      .then(({ address: saved }) => {
        if (!active) return
        if (saved) {
          const nextAddress = Object.fromEntries(addressFields.map(([name]) => [name, saved[name] || '']))
          setSavedAddress(nextAddress)
          setAddress(nextAddress)
        } else {
          setEditingAddress(true)
        }
      })
      .catch((requestError) => {
        if (active) {
          setAddressLoadError(requestError.message)
          setEditingAddress(true)
        }
      })
      .finally(() => { if (active) setAddressLoading(false) })
    return () => { active = false }
  }, [token])

  function updateAddress(event) {
    setAddress((current) => ({ ...current, [event.target.name]: event.target.value }))
    setAddressConfirmed(false)
  }

  async function loadRazorpay() {
    if (window.Razorpay) return true
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    let gatewayOpened = false
    try {
      const savedAddressResult = await request('/users/me/address', {
        method: 'PUT',
        body: { address },
        token,
      })
      const shippingAddress = savedAddressResult.address || address
      setAddressLoadError('')
      setSavedAddress(shippingAddress)
      setAddress(shippingAddress)
      setEditingAddress(false)
      setAddressConfirmed(true)
      const orderResult = await request('/orders', {
        method: 'POST',
        body: { shippingAddress, paymentMethod: method, ...(selectedCoupon ? { couponCode: selectedCoupon } : {}) },
        token,
      })
      const order = orderResult.order
      if (method === 'COD') {
        const paymentResult = await request('/payments', { method: 'POST', body: { orderId: order._id, method: 'COD' }, token })
        navigate(`/payment-success/${order._id}`, { replace: true, state: { order: paymentResult.order || order, method: 'COD', emailSent: paymentResult.emailSent } })
        return
      }

      const paymentOrder = await request('/payments/razorpay/order', { method: 'POST', body: { orderId: order._id, method }, token })
      if (!await loadRazorpay()) throw new Error('The secure payment window could not be loaded. Please try again.')
      const checkout = new window.Razorpay({
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: 'Glamora',
        description: `Order ${order._id}`,
        order_id: paymentOrder.gatewayOrderId,
        prefill: { name: user?.name || address.name, email: user?.email, contact: address.phone },
        theme: { color: '#a42359' },
        method: { card: true, upi: true, netbanking: true, wallet: false, emi: false, paylater: false },
        handler: async (response) => {
          try {
            const verified = await request('/payments/razorpay/verify', {
              method: 'POST',
              body: {
                orderId: order._id,
                method,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              token,
            })
            navigate(`/payment-success/${order._id}`, { replace: true, state: { order: verified.order, method, emailSent: verified.emailSent } })
          } catch (verificationError) {
            setError(`Payment confirmation could not be verified: ${verificationError.message}. Do not retry payment until you check My Orders.`)
          } finally {
            setSubmitting(false)
          }
        },
        modal: { ondismiss: () => setSubmitting(false) },
      })
      checkout.on('payment.failed', (failure) => {
        setError(failure.error?.description || 'Payment was not completed. Your order remains pending.')
        setSubmitting(false)
      })
      checkout.open()
      gatewayOpened = true
      return
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      if (!gatewayOpened) setSubmitting(false)
    }
  }

  if (loading || addressLoading) return <section className="store-page"><div className="store-loading">Preparing checkout…</div></section>
  if (!cart.items?.length) return <section className="store-page"><div className="store-empty">Your shopping bag is empty. <Link to="/products">Browse products</Link></div></section>

  const subtotal = Number(cart.totalAmount || 0)
  const shipping = subtotal >= 1000 ? 0 : 50
  const activeCoupon = coupons.find((coupon) => coupon.code === selectedCoupon)
  const couponDiscount = activeCoupon
    ? Math.min(
      subtotal,
      activeCoupon.discountType === 'percentage'
        ? Math.min(
          subtotal * Number(activeCoupon.discountValue) / 100,
          activeCoupon.maximumDiscount != null ? Number(activeCoupon.maximumDiscount) : Infinity,
        )
        : Number(activeCoupon.discountValue),
    )
    : 0
  const total = Math.max(0, subtotal + shipping - couponDiscount)

  function applyCoupon(coupon) {
    setCouponError('')
    setSelectedCoupon(coupon.code)
  }

  return (
    <section className="store-page checkout-page">
      <div className="store-page-heading"><span className="store-kicker">ONE LAST STEP</span><h1>Checkout</h1><p>Your details stay safe. Card information is entered only on the secure payment gateway.</p></div>
      {error && <p className="store-error" role="alert">{error}</p>}
      <form className="checkout-layout" onSubmit={submit}>
        <div className="checkout-main">
          <section className="checkout-panel">
            <h2><span>1</span> Shipping address</h2>
            {addressLoadError && <p className="store-inline-error" role="alert">Your saved address could not be loaded: {addressLoadError}. Enter it below.</p>}
            {savedAddress && !editingAddress
              ? <div className="checkout-saved-address">
                <div className="saved-address-details">
                  <b>{savedAddress.name}</b>
                  <span>{savedAddress.street}</span>
                  <span>{[savedAddress.city, savedAddress.state, savedAddress.pincode].filter(Boolean).join(', ')}</span>
                  <span>{savedAddress.phone}</span>
                </div>
                <button className="address-edit-button" type="button" onClick={() => { setEditingAddress(true); setAddressConfirmed(false) }}>Change address</button>
                <label className="address-confirm-option"><input type="checkbox" required checked={addressConfirmed} onChange={(event) => setAddressConfirmed(event.target.checked)} /><span>Confirm this delivery address for your order</span></label>
              </div>
              : <>
                {savedAddress && <button className="address-edit-button" type="button" onClick={() => { setAddress(savedAddress); setEditingAddress(false) }}>Use saved address</button>}
                <div className="store-form-grid">{addressFields.map(([name, label, type, autoComplete]) => <label className="store-label" key={name}>{label}<input className="store-input" name={name} type={type} autoComplete={autoComplete} required value={address[name]} onChange={updateAddress} /></label>)}</div>
                <p className="address-save-note">We’ll save this address for your next order.</p>
              </>}
          </section>
          <section className="checkout-panel checkout-coupons">
            <h2><Tag size={17} /> Available coupons</h2>
            <p className="coupon-intro">Choose an offer that matches your order subtotal.</p>
            {couponsLoading && <p className="coupon-empty">Loading available coupons…</p>}
            {couponError && <p className="coupon-load-error" role="alert">Offers could not be loaded: {couponError}. Check that the backend is running and has active coupons.</p>}
            {!couponsLoading && !couponError && coupons.length === 0 && <p className="coupon-empty">There are no active coupons right now.</p>}
            <div className="coupon-list">
              {coupons.map((coupon) => {
                const eligible = subtotal >= Number(coupon.minimumOrderAmount || 0)
                const amountNeeded = Math.max(0, Number(coupon.minimumOrderAmount || 0) - subtotal)
                const isSelected = selectedCoupon === coupon.code
                const offer = coupon.discountType === 'percentage'
                  ? `${coupon.discountValue}% off${coupon.maximumDiscount != null ? ` (up to ₹${Number(coupon.maximumDiscount).toLocaleString('en-IN')})` : ''}`
                  : `₹${Number(coupon.discountValue).toLocaleString('en-IN')} off`
                return (
                  <article className={`coupon-card ${isSelected ? 'coupon-card-selected' : ''}`} key={coupon.code}>
                    <div className="coupon-card-content">
                      <div className="coupon-card-heading"><b>{coupon.code}</b><span>{offer}</span></div>
                      {eligible
                        ? <p>{isSelected ? 'Coupon applied to your order.' : `Minimum order ₹${Number(coupon.minimumOrderAmount || 0).toLocaleString('en-IN')}`}</p>
                        : <p>Shop for ₹{amountNeeded.toLocaleString('en-IN')} more to avail this coupon.</p>}
                    </div>
                    <button
                      className="coupon-action"
                      type="button"
                      disabled={!eligible}
                      onClick={() => isSelected ? setSelectedCoupon('') : applyCoupon(coupon)}
                      aria-label={isSelected ? `Remove ${coupon.code}` : `Apply ${coupon.code}`}
                    >
                      {isSelected ? <><Check size={14} /> Applied <X size={13} /></> : 'Apply'}
                    </button>
                  </article>
                )
              })}
            </div>
          </section>
          <section className="checkout-panel">
            <h2><span>2</span> Payment method</h2>
            <label className={`payment-option ${method === 'COD' ? 'selected' : ''}`}><input type="radio" name="payment" value="COD" checked={method === 'COD'} onChange={() => setMethod('COD')} /><span><b>Cash on delivery</b><small>Pay when your order arrives</small></span></label>
            <label className={`payment-option ${method === 'Card' ? 'selected' : ''}`}><input type="radio" name="payment" value="Card" checked={method === 'Card'} onChange={() => setMethod('Card')} /><span><b>Card, UPI or net banking</b><small>Securely processed by Razorpay</small></span><ShieldCheck size={18} /></label>
            <p className="checkout-security"><ShieldCheck size={14} /> Glamora never collects or stores your card number or CVV.</p>
          </section>
        </div>
        <aside className="checkout-summary"><h2>Order summary <span>{cart.items.length} items</span></h2>
          {cart.items.map((item) => <div className="checkout-item" key={item._id}><span>{item.product?.name || 'Product'} <small>× {item.quantity}{item.shade ? ` · ${item.shade}` : ''}</small></span><b>₹{(item.price * item.quantity).toLocaleString('en-IN')}</b></div>)}
          <div className="checkout-totals"><p><span>Subtotal</span><b>₹{subtotal.toLocaleString('en-IN')}</b></p><p><span>Shipping</span><b>{shipping ? `₹${shipping}` : 'Free'}</b></p>{activeCoupon && <p className="coupon-discount-row"><span>Coupon ({activeCoupon.code})</span><b>−₹{couponDiscount.toLocaleString('en-IN')}</b></p>}<p className="grand-total"><span>Total</span><b>₹{total.toLocaleString('en-IN')}</b></p></div>
          <button className="store-button checkout-submit" disabled={submitting || (Boolean(savedAddress) && !editingAddress && !addressConfirmed)}>{submitting ? 'Processing…' : method === 'COD' ? 'Place order' : 'Continue to secure payment'}<ArrowRight size={15} /></button>
          <Link className="checkout-back" to="/cart"><ArrowLeft size={13} /> Back to bag</Link>
        </aside>
      </form>
    </section>
  )
}

export default Checkout
