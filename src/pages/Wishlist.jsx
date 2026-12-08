import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useAuth } from '../context/useAuth'
import { request } from '../services/api'
import './Wishlist.css'

function Wishlist() {
  const { token } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    request('/wishlist', { token })
      .then((data) => { if (active) { setProducts(data.products || []); setError('') } })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  function reloadWishlist() {
    request('/wishlist', { token })
      .then((data) => { setProducts(data.products || []); setError('') })
      .catch((requestError) => setError(requestError.message))
  }

  return (
    <section className="store-page wishlist-page">
      <div className="store-page-heading"><span className="store-kicker">SAVED WITH LOVE</span><h1>Your wishlist</h1><p>All the beauty you’re keeping close.</p></div>
      {error && <p className="store-error" role="alert">{error}</p>}
      {loading ? <div className="store-loading">Loading your wishlist…</div> : products.length ? <div className="store-grid">{products.map((product) => <ProductCard key={product._id} product={product} onWishlistChange={reloadWishlist} onRemoveWishlist />)}</div> : <div className="wishlist-empty"><Heart size={34} /><h2>Your wishlist is ready for inspiration</h2><p>Tap the heart on a product to save it here.</p><Link to="/products" className="store-button">Find your favorites</Link></div>}
    </section>
  )
}

export default Wishlist
