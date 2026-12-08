import { useState } from 'react'
import { Heart, ShoppingBag, Star } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { createResource, request } from '../services/api'
import { productImage, productPrice } from '../services/product'
import './ProductCard.css'

function ProductCard({ product, isWishlisted = false, onWishlistChange, onRemoveWishlist }) {
  const { token } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [wishlistOverride, setWishlistOverride] = useState(null)
  const [wishlistBusy, setWishlistBusy] = useState(false)
  const wishlisted = wishlistOverride ?? Boolean(isWishlisted || onRemoveWishlist)
  const price = productPrice(product)
  const originalPrice = Number(product.price || 0)

  async function addToCart() {
    if (!token) {
      navigate('/login', { state: { from: location.pathname, authRequired: true } })
      return
    }
    try {
      await createResource('/cart', { productId: product._id, quantity: 1 }, token)
      window.dispatchEvent(new Event('glamora-cart-updated'))
    } catch (error) {
      window.alert(error.message)
    }
  }

  async function toggleWishlist() {
    if (!token) {
      navigate('/login', { state: { from: location.pathname, authRequired: true } })
      return
    }
    setWishlistBusy(true)
    try {
      if (wishlisted) await request(`/wishlist/${product._id}`, { method: 'DELETE', token })
      else await createResource('/wishlist', { productId: product._id }, token)
      setWishlistOverride(!wishlisted)
      onWishlistChange?.()
    } catch (error) {
      window.alert(error.message)
    } finally {
      setWishlistBusy(false)
    }
  }

  return (
    <article className="product-card">
      <div className="product-card-visual">
        <Link to={`/products/${product._id}`} className="product-image-link" aria-label={`View ${product.name}`}>
          {productImage(product)
            ? <img src={productImage(product)} alt={product.name} loading="lazy" />
            : <span className="product-image-placeholder" aria-hidden="true"><ShoppingBag size={32} /></span>}
        </Link>
        {Number(product.discountPercentage) > 0 && <span className="product-discount">{Math.round(product.discountPercentage)}% OFF</span>}
        <button className={`product-wish-button ${wishlisted ? 'is-wishlisted' : ''}`} onClick={toggleWishlist} disabled={wishlistBusy} aria-pressed={wishlisted} aria-label={`${wishlisted ? 'Remove' : 'Add'} ${product.name} ${wishlisted ? 'from' : 'to'} wishlist`}><Heart size={17} fill={wishlisted ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="product-card-info">
        <p className="product-card-brand">{product.brand?.name || 'Beauty'}</p>
        <Link to={`/products/${product._id}`} className="product-card-name">{product.name}</Link>
        <div className="product-rating"><Star size={13} fill="currentColor" /><b>{Number(product.rating || 0).toFixed(1)}</b><span>({product.totalReviews || 0})</span></div>
        <div className="product-price-row"><strong>₹{price.toLocaleString('en-IN')}</strong>{originalPrice > price && <del>₹{originalPrice.toLocaleString('en-IN')}</del>}</div>
        <button className="product-add-button" onClick={addToCart}><ShoppingBag size={15} /> Add to bag</button>
      </div>
    </article>
  )
}

export default ProductCard
