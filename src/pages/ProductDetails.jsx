import { useEffect, useState } from 'react'
import { ArrowLeft, Heart, ShoppingBag, Star } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { createResource, getResource } from '../services/api'
import { productGalleryImages, productPrice } from '../services/product'
import './ProductDetails.css'

function ProductDetails() {
  const { id } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [shade, setShade] = useState('')
  const [tab, setTab] = useState('description')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getResource(`/products/${id}`), getResource(`/reviews/product/${id}`)])
      .then(([productData, reviewData]) => {
        if (!active) return
        setProduct(productData)
        setReviews(reviewData || [])
        setShade(productData.shades?.[0]?.name || '')
        setSelectedImage(0)
        setQuantity(1)
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  async function addItem(endpoint, body) {
    if (!token) {
      navigate('/login', { state: { from: `/products/${id}`, authRequired: true } })
      return
    }
    try {
      await createResource(endpoint, body, token)
      setMessage(endpoint === '/cart' ? 'Added to your shopping bag.' : 'Added to your wishlist.')
      if (endpoint === '/cart') window.dispatchEvent(new Event('glamora-cart-updated'))
    } catch (requestError) {
      setMessage(requestError.message)
    }
  }

  if (loading) return <section className="store-page"><div className="store-loading">Loading product…</div></section>
  if (error || !product) return <section className="store-page"><p className="store-error">{error || 'Product not found.'}</p><Link className="store-button" to="/products"><ArrowLeft size={15} /> Back to shop</Link></section>
  const selectedShade = product.shades?.find((item) => item.name === shade) || product.shades?.[0]
  const images = productGalleryImages(product, selectedShade)
  const stock = Number(selectedShade?.stock ?? product.stock ?? 0)
  const currentPrice = Number(selectedShade?.price ?? productPrice(product))

  return (
    <section className="store-page product-details-page">
      <div className="product-breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/products">Shop</Link><span>/</span>{product.name}</div>
      <div className="product-detail-layout">
        <div className="product-gallery">
          <div className="product-main-image">{images[selectedImage] ? <img src={images[selectedImage]} alt={`${product.name}${selectedShade?.name ? ` - ${selectedShade.name}` : ''}`} /> : <span aria-hidden="true"><ShoppingBag size={48} /></span>}</div>
          {images.length > 1 && <div className="product-thumbnails">{images.map((image, index) => <button key={`${image}-${index}`} className={index === selectedImage ? 'active' : ''} onClick={() => setSelectedImage(index)} aria-label={`View image ${index + 1}`}><img src={image} alt="" loading="lazy" decoding="async" /></button>)}</div>}
        </div>
        <div className="product-detail-copy">
          <span className="store-kicker">{product.brand?.name || 'GLAMORA BEAUTY'}</span>
          <h1>{product.name}</h1>
          <div className="detail-rating"><span><Star size={15} fill="currentColor" /> {Number(product.rating || 0).toFixed(1)}</span><a href="#product-reviews">{product.totalReviews || reviews.length} reviews</a></div>
          <div className="detail-price"><strong>₹{currentPrice.toLocaleString('en-IN')}</strong>{Number(product.price) > currentPrice && <del>₹{Number(product.price).toLocaleString('en-IN')}</del>}{Number(product.discountPercentage) > 0 && <span>{Math.round(product.discountPercentage)}% off</span>}</div>
          <p className="detail-description">{product.description}</p>
          {product.shades?.length > 0 && <fieldset className="shade-options"><legend>Choose a shade {selectedShade?.name && <span>· {selectedShade.name}</span>}</legend><div>{product.shades.map((item) => <button type="button" key={item._id || item.name} className={selectedShade?.name === item.name ? 'selected' : ''} onClick={() => { setShade(item.name); setSelectedImage(0); setQuantity(1); setMessage('') }} aria-pressed={selectedShade?.name === item.name} disabled={item.stock === 0} title={`${item.name}${item.stock === 0 ? ' - out of stock' : ''}`}><i style={{ backgroundColor: item.hexCode || '#d65682' }} />{item.name}</button>)}</div></fieldset>}
          <div className="product-stock">{stock > 0 ? `${stock} in stock` : 'Currently out of stock'}</div>
          <div className="product-detail-actions"><div className="quantity-control"><button onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">−</button><span>{quantity}</span><button disabled={quantity >= stock} onClick={() => setQuantity((value) => Math.min(stock, value + 1))} aria-label="Increase quantity">+</button></div><button className="store-button" disabled={stock < 1} onClick={() => addItem('/cart', { productId: id, quantity, shade: selectedShade?.name || undefined })}><ShoppingBag size={16} /> Add to bag</button><button className="detail-wish" onClick={() => addItem('/wishlist', { productId: id })} aria-label="Add to wishlist"><Heart size={18} /></button></div>
          {message && <p className="detail-feedback" role="status">{message}</p>}
        </div>
      </div>
      <section className="product-extra">
        <div className="product-tabs"><button className={tab === 'description' ? 'active' : ''} onClick={() => setTab('description')}>Description</button><button className={tab === 'ingredients' ? 'active' : ''} onClick={() => setTab('ingredients')}>Ingredients</button><button className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')}>Reviews ({reviews.length})</button></div>
        {tab === 'description' && <p>{product.description}</p>}
        {tab === 'ingredients' && (product.ingredients?.length ? <ul>{product.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}</ul> : <p>Ingredient details have not been added for this product.</p>)}
        {tab === 'reviews' && <div id="product-reviews">{reviews.length ? reviews.map((review) => <article className="product-review" key={review._id}><b>{review.user?.name || 'Glamora customer'}</b><span>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span><p>{review.comment}</p></article>) : <p>No reviews yet.</p>}</div>}
      </section>
    </section>
  )
}

export default ProductDetails
