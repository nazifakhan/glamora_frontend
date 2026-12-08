import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, Gift, Headphones, PackageCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useAuth } from '../context/useAuth'
import { getResource } from '../services/api'
import './Home.css'

function Home() {
  const { token } = useAuth()
  const [banners, setBanners] = useState([])
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [activeBannerIndex, setActiveBannerIndex] = useState(0)
  const [pauseBannerRotation, setPauseBannerRotation] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [wishlistState, setWishlistState] = useState({ token: '', ids: new Set(), error: '' })
  const [wishlistRefreshVersion, setWishlistRefreshVersion] = useState(0)
  const wishlist = wishlistState.token === token ? wishlistState : null
  const wishlistIds = wishlist?.ids || new Set()
  const wishlistError = wishlist?.error || ''

  const refreshWishlist = useCallback(() => setWishlistRefreshVersion((version) => version + 1), [])

  useEffect(() => {
    let active = true
    Promise.all([getResource('/banners'), getResource('/categories'), getResource('/products')])
      .then(([bannerData, categoryData, productData]) => {
        if (!active) return
        const now = Date.now()
        setBanners((bannerData || []).filter((item) => item.status !== false
          && (!item.endDate || new Date(item.endDate).getTime() >= now)))
        setCategories((categoryData || []).filter((item) => item.status !== false))
        setProducts((productData || []).filter((item) => item.status !== false))
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!token) return undefined
    let active = true
    getResource('/wishlist', token)
      .then((data) => {
        if (active) setWishlistState({ token, ids: new Set((data.products || []).map((product) => String(product._id))), error: '' })
      })
      .catch((requestError) => {
        if (active) setWishlistState({ token, ids: new Set(), error: requestError.message })
      })
    return () => { active = false }
  }, [token, wishlistRefreshVersion])

  useEffect(() => {
    if (banners.length < 2 || pauseBannerRotation) return undefined
    const interval = window.setInterval(() => {
      setActiveBannerIndex((index) => (index + 1) % banners.length)
    }, 5000)
    return () => window.clearInterval(interval)
  }, [banners.length, pauseBannerRotation])

  const slides = banners.length ? banners : [null]

  return (
    <div className="home-page">
      <section
        className="home-hero"
        aria-label="Featured banners"
        onMouseEnter={() => setPauseBannerRotation(true)}
        onMouseLeave={() => setPauseBannerRotation(false)}
        onFocusCapture={() => setPauseBannerRotation(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPauseBannerRotation(false)
        }}
      >
        <div className="home-hero-track" style={{ transform: `translateX(-${activeBannerIndex * 100}%)` }}>
          {slides.map((banner, index) => (
            <article
              key={banner?._id || 'default-banner'}
              className="home-hero-slide"
              aria-hidden={index !== activeBannerIndex}
              style={banner?.image ? { backgroundImage: `linear-gradient(90deg,rgba(255,239,247,.97) 0%,rgba(255,239,247,.86) 44%,rgba(255,239,247,.05) 100%),url("${banner.image}")` } : undefined}
            >
              <div className="home-hero-content">
                <p className="home-eyebrow"><Sparkles size={14} /> YOUR BEAUTY, YOUR WAY</p>
                <h1>{banner?.title || <>A little more <em>glow</em>,<br />a lot more you.</>}</h1>
                <p>{banner?.subtitle || 'Find the colors, care and confidence that feel like you.'}</p>
                <Link className="store-button" to={banner?.buttonLink || '/products'} tabIndex={index === activeBannerIndex ? undefined : -1}>{banner?.buttonText || 'Explore the collection'}<ArrowRight size={16} /></Link>
              </div>
              {banner?.discount && <span className="home-offer">{banner.discount}</span>}
              {!banner?.image && <div className="home-hero-art" aria-hidden="true"><div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" /><span>✿</span><i>✧</i></div>}
            </article>
          ))}
        </div>
        {banners.length > 1 && (
          <div className="home-banner-controls" role="group" aria-label="Banner controls">
            <button type="button" className="home-banner-arrow" aria-label="Previous banner" onClick={() => setActiveBannerIndex((index) => (index - 1 + banners.length) % banners.length)}><ArrowLeft size={15} /></button>
            {banners.map((banner, index) => (
              <button
                type="button"
                key={banner._id}
                className={`home-banner-dot ${index === activeBannerIndex ? 'active' : ''}`}
                aria-label={`Show banner ${index + 1}`}
                aria-current={index === activeBannerIndex ? 'true' : undefined}
                onClick={() => setActiveBannerIndex(index)}
              />
            ))}
            <button type="button" className="home-banner-arrow" aria-label="Next banner" onClick={() => setActiveBannerIndex((index) => (index + 1) % banners.length)}><ArrowRight size={15} /></button>
          </div>
        )}
      </section>

      <section className="home-service-row" aria-label="Our service promises">
        <div><PackageCheck /><span><b>Complimentary shipping</b><small>On orders above ₹999</small></span></div>
        <div><BadgeCheck /><span><b>Beauty you can trust</b><small>Carefully curated products</small></span></div>
        <div><Gift /><span><b>Easy returns</b><small>7-day return window</small></span></div>
        <div><Headphones /><span><b>Here to help</b><small>Ask our beauty assistant</small></span></div>
      </section>

      {error && <p className="store-error home-load-error" role="alert">We couldn't load the latest store collection: {error}</p>}
      {wishlistError && <p className="store-error" role="alert">Wishlist status could not be loaded: {wishlistError}</p>}

      <section className="home-section store-page">
        <div className="store-section-heading"><div><p className="store-kicker">FIND YOUR FAVORITES</p><h2>Shop by category</h2></div><Link to="/categories">View all <ArrowRight size={14} /></Link></div>
        {loading ? <div className="store-loading">Loading categories…</div> : categories.length ? (
          <div className="home-category-grid">
            {categories.slice(0, 6).map((category) => (
              <Link key={category._id} to={`/products?category=${category._id}`} className="home-category">
                <div className="home-category-image">{category.image ? <img src={category.image} alt="" loading="lazy" /> : <Sparkles size={25} />}</div>
                <span>{category.name}</span>
              </Link>
            ))}
          </div>
        ) : <p className="store-empty">Categories will appear here as soon as they’re available.</p>}
      </section>

      <section className="home-feature store-page">
        <div className="store-section-heading"><div><p className="store-kicker">THE GOOD STUFF</p><h2>Discover the collection</h2></div><Link to="/products">Shop all products <ArrowRight size={14} /></Link></div>
        {loading ? <div className="store-loading">Finding your next favorite…</div> : products.length ? (
          <div className="store-grid">{products.slice(0, 4).map((product) => <ProductCard key={product._id} product={product} isWishlisted={wishlistIds.has(String(product._id))} onWishlistChange={refreshWishlist} />)}</div>
        ) : <p className="store-empty">New beauty finds are on their way. Check back soon.</p>}
      </section>
    </div>
  )
}

export default Home
