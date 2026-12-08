import { useEffect, useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getResource } from '../services/api'
import './Categories.css'

function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getResource('/categories')
      .then((data) => { if (active) setCategories((data || []).filter((item) => item.status !== false)) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <section className="store-page categories-page">
      <div className="store-page-heading"><span className="store-kicker">EXPLORE THE COLLECTION</span><h1>Beauty, by category</h1><p>Find just the right place to begin your next beauty ritual.</p></div>
      {error && <p className="store-error" role="alert">Categories could not be loaded: {error}</p>}
      {loading ? <div className="store-loading">Loading categories…</div> : categories.length ? <div className="categories-grid">
        {categories.map((category) => <Link className="category-tile" key={category._id} to={`/products?category=${category._id}`}>
          <div className="category-tile-image">{category.image ? <img src={category.image} alt="" loading="lazy" /> : <Sparkles size={30} />}</div>
          <div><h2>{category.name}</h2><p>{category.description || 'Discover beauty essentials selected for you.'}</p><span>Explore products <ArrowRight size={14} /></span></div>
        </Link>)}
      </div> : <p className="store-empty">Categories will appear here when the store adds them.</p>}
    </section>
  )
}

export default Categories
