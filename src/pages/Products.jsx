import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getResource } from '../services/api'
import ProductCard from '../components/ProductCard'
import './Products.css'

function Products() {
  const { token } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [wishlistState, setWishlistState] = useState({ token: '', ids: new Set(), error: '' })
  const [wishlistRefreshVersion, setWishlistRefreshVersion] = useState(0)
  const wishlist = wishlistState.token === token ? wishlistState : null
  const wishlistIds = wishlist?.ids || new Set()
  const wishlistError = wishlist?.error || ''
  const search = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const brand = searchParams.get('brand') || ''
  const sort = searchParams.get('sort') || 'newest'
  const minPrice = searchParams.get('min') || ''
  const maxPrice = searchParams.get('max') || ''

  const refreshWishlist = useCallback(() => setWishlistRefreshVersion((version) => version + 1), [])

  const availableBrands = useMemo(() => {
    if (!category) return brands
    const categoryBrandIds = new Set(products
      .filter((item) => String(item.category?._id || item.category || '') === category)
      .map((item) => String(item.brand?._id || item.brand || ''))
      .filter(Boolean))
    return brands.filter((item) => categoryBrandIds.has(String(item._id)))
  }, [brands, category, products])
  const selectedBrand = availableBrands.some((item) => String(item._id) === brand) ? brand : ''

  useEffect(() => {
    let active = true
    Promise.all([getResource('/products'), getResource('/categories'), getResource('/brands')])
      .then(([productData, categoryData, brandData]) => {
        if (!active) return
        setProducts((productData || []).filter((item) => item.status !== false))
        setCategories((categoryData || []).filter((item) => item.status !== false))
        setBrands((brandData || []).filter((item) => item.status !== false))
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

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (key === 'category') next.delete('brand')
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next)
  }

  const filteredProducts = useMemo(() => {
    const normalized = search.trim().toLowerCase()
    const items = products.filter((item) => {
      const price = Number(item.discountPrice || item.price || 0)
      const matchesSearch = !normalized || `${item.name} ${item.description || ''} ${item.brand?.name || ''} ${item.category?.name || ''}`.toLowerCase().includes(normalized)
      return matchesSearch
        && (!category || item.category?._id === category || item.category === category)
        && (!selectedBrand || item.brand?._id === selectedBrand || item.brand === selectedBrand)
        && (!minPrice || price >= Number(minPrice))
        && (!maxPrice || price <= Number(maxPrice))
    })
    return items.sort((a, b) => {
      if (sort === 'price-low') return Number(a.discountPrice || a.price) - Number(b.discountPrice || b.price)
      if (sort === 'price-high') return Number(b.discountPrice || b.price) - Number(a.discountPrice || a.price)
      if (sort === 'popular') return Number(b.totalReviews || 0) - Number(a.totalReviews || 0) || Number(b.rating || 0) - Number(a.rating || 0)
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    })
  }, [products, search, category, selectedBrand, minPrice, maxPrice, sort])

  return (
    <section className="store-page products-page">
      <div className="store-page-heading"><span className="store-kicker">CURATED FOR YOUR RITUAL</span><h1>{search ? `Results for “${search}”` : 'Shop beauty'}</h1><p>Explore products from the Glamora collection.</p></div>
      <div className="products-layout">
        <aside className="products-filters">
          <h2>Filter & sort</h2>
          <label className="store-label">Category<select className="store-input" value={category} onChange={(event) => updateParam('category', event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label>
          <label className="store-label">Brand<select className="store-input" value={selectedBrand} onChange={(event) => updateParam('brand', event.target.value)}><option value="">All brands</option>{availableBrands.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</select></label>
          <fieldset><legend>Price range</legend><div className="price-inputs"><label><span>Min ₹</span><input value={minPrice} onChange={(event) => updateParam('min', event.target.value)} type="number" min="0" placeholder="0" /></label><label><span>Max ₹</span><input value={maxPrice} onChange={(event) => updateParam('max', event.target.value)} type="number" min="0" placeholder="Any" /></label></div></fieldset>
          <label className="store-label">Sort by<select className="store-input" value={sort} onChange={(event) => updateParam('sort', event.target.value)}><option value="newest">Newest</option><option value="popular">Popularity</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
          <button className="products-reset" onClick={() => setSearchParams(search ? { q: search } : {})}>Clear filters</button>
        </aside>
        <div className="products-results">
          <div className="products-toolbar"><span>{loading ? 'Loading products…' : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'}`}</span><select aria-label="Sort products" value={sort} onChange={(event) => updateParam('sort', event.target.value)}><option value="newest">Newest</option><option value="popular">Popularity</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div>
          {error && <p className="store-error" role="alert">Products could not be loaded: {error}</p>}
          {wishlistError && <p className="store-error" role="alert">Wishlist status could not be loaded: {wishlistError}</p>}
          {loading ? <div className="store-loading">Loading products…</div> : filteredProducts.length ? <div className="store-grid">{filteredProducts.map((product) => <ProductCard key={product._id} product={product} isWishlisted={wishlistIds.has(String(product._id))} onWishlistChange={refreshWishlist} />)}</div> : <p className="store-empty">No products match those filters yet. Try adjusting your search.</p>}
        </div>
      </div>
    </section>
  )
}

export default Products
