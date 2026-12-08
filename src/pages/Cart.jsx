import { useEffect, useState } from 'react'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { request } from '../services/api'
import { productImage } from '../services/product'
import './Cart.css'

function Cart() {
  const { token } = useAuth()
  const [cart, setCart] = useState({ items: [], totalAmount: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')

  useEffect(() => {
    let active = true
    request('/cart', { token })
      .then((data) => { if (active) { setCart(data); setError('') } })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  async function changeQuantity(item, quantity) {
    if (quantity < 1) return
    setBusyId(item._id)
    try {
      const result = await request(`/cart/${item._id}`, { method: 'PUT', body: { quantity }, token })
      setCart(result.cart)
      window.dispatchEvent(new Event('glamora-cart-updated'))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  async function removeItem(itemId) {
    setBusyId(itemId)
    try {
      const result = await request(`/cart/${itemId}`, { method: 'DELETE', token })
      setCart(result.cart)
      window.dispatchEvent(new Event('glamora-cart-updated'))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusyId('')
    }
  }

  if (loading) return <section className="store-page"><div className="store-loading">Loading your bag…</div></section>

  return (
    <section className="store-page cart-page">
      <div className="store-page-heading"><span className="store-kicker">YOUR PICKS</span><h1>Your shopping bag</h1><p>Almost yours. Review your items before checkout.</p></div>
      {error && <p className="store-error" role="alert">{error}</p>}
      {!cart.items?.length ? <div className="cart-empty"><ShoppingBag size={35} /><h2>Your bag is taking a little break</h2><p>Find something lovely to add to your beauty ritual.</p><Link className="store-button" to="/products">Explore products <ArrowRight size={15} /></Link></div> : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => {
              const product = item.product || {}
              return <article className="cart-item" key={item._id}>
                <Link to={`/products/${product._id}`} className="cart-item-image">{productImage(product) ? <img src={productImage(product)} alt={product.name} loading="lazy" decoding="async" /> : <ShoppingBag size={24} />}</Link>
                <div className="cart-item-copy"><Link to={`/products/${product._id}`}><h2>{product.name || 'Product'}</h2></Link><p>{product.brand?.name || 'Glamora beauty'}{item.shade ? ` · ${item.shade}` : ''}</p><strong>₹{Number(item.price).toLocaleString('en-IN')}</strong></div>
                <div className="cart-item-quantity"><button disabled={busyId === item._id || item.quantity <= 1} onClick={() => changeQuantity(item, item.quantity - 1)} aria-label="Decrease quantity"><Minus size={13} /></button><span>{item.quantity}</span><button disabled={busyId === item._id} onClick={() => changeQuantity(item, item.quantity + 1)} aria-label="Increase quantity"><Plus size={13} /></button></div>
                <strong className="cart-item-total">₹{(item.price * item.quantity).toLocaleString('en-IN')}</strong>
                <button className="cart-remove" disabled={busyId === item._id} onClick={() => removeItem(item._id)} aria-label={`Remove ${product.name || 'item'}`}><Trash2 size={16} /></button>
              </article>
            })}
            <Link to="/products" className="continue-shopping">← Continue shopping</Link>
          </div>
          <aside className="cart-summary"><h2>Order summary</h2><div><span>Subtotal</span><b>₹{Number(cart.totalAmount || 0).toLocaleString('en-IN')}</b></div><div><span>Shipping</span><b>Calculated at checkout</b></div><div className="cart-summary-total"><span>Total</span><b>₹{Number(cart.totalAmount || 0).toLocaleString('en-IN')}</b></div><p>Free shipping on orders above ₹999.</p><Link className="store-button" to="/checkout">Continue to checkout <ArrowRight size={15} /></Link></aside>
        </div>
      )}
    </section>
  )
}

export default Cart
