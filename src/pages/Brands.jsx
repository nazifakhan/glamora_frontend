import { useEffect, useState } from 'react'
import { ArrowUpRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getResource } from '../services/api'
import './Brands.css'

function Brands() {
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getResource('/brands')
      .then((data) => { if (active) setBrands((data || []).filter((item) => item.status !== false)) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <section className="store-page brands-page">
      <div className="store-page-heading"><span className="store-kicker">BEAUTY WORTH KNOWING</span><h1>Meet the brands</h1><p>Explore the labels and makers in the Glamora collection.</p></div>
      {error && <p className="store-error" role="alert">Brands could not be loaded: {error}</p>}
      {loading ? <div className="store-loading">Loading brands…</div> : brands.length ? <div className="brands-grid">
        {brands.map((brand) => <Link className="brand-tile" key={brand._id} to={`/products?brand=${brand._id}`}>
          <div className="brand-logo">{brand.logo ? <img src={brand.logo} alt={`${brand.name} logo`} loading="lazy" /> : <Sparkles size={25} />}</div>
          <h2>{brand.name}</h2><p>{brand.description || 'Discover this brand’s beauty collection.'}</p><span>Shop this brand <ArrowUpRight size={14} /></span>
        </Link>)}
      </div> : <p className="store-empty">Brand collections will appear here soon.</p>}
    </section>
  )
}

export default Brands
