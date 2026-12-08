import Category from './Category/Category'
import Brand from './Brand/Brand'
import Product from './Product/Product'
import Coupon from './Coupon/Coupon'
import Banner from './Banner/Banner'
import Order from './Order/Order'
import Payment from './Payment/Payment'
import Review from './Review/Review'
import User from './User/User'
import Footer from '../components/Footer'
import { getResource } from '../services/api'
import { useEffect, useState } from 'react'

const resourcePages = {
  Category: Category,
  Brand,
  Product,
  Coupon,
  Banner,
  Order,
  Payment,
  Review,
  User,
}

function Overview({ token, onNavigate }) {
  const [counts, setCounts] = useState({ categories: '—', brands: '—', products: '—', banners: '—', orders: '—', payments: '—', reviews: '—', users: '—' })
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    async function loadCounts() {
      const resources = [
        ['categories', '/categories'],
        ['brands', '/brands'],
        ['products', '/products'],
        ['banners', '/banners'],
        ['orders', '/orders'],
        ['payments', '/payments'],
        ['reviews', '/reviews'],
        ['users', '/users'],
      ]
      const results = await Promise.allSettled(resources.map(([, path]) => getResource(path, token)))
      if (!active) return
      const next = { categories: '—', brands: '—', products: '—', banners: '—', orders: '—', payments: '—', reviews: '—', users: '—' }
      const errors = []
      results.forEach((result, index) => {
        const [key, path] = resources[index]
        if (result.status === 'fulfilled' && Array.isArray(result.value)) {
          next[key] = result.value.length
        } else if (result.status === 'rejected') {
          errors.push(`${path.slice(1)}: ${result.reason.message}`)
        }
      })
      setCounts(next)
      setLoadError(errors.join(' '))
    }
    loadCounts()
    return () => { active = false }
  }, [token])

  const cards = [
    { key: 'categories', label: 'Categories', icon: '▦', color: 'rose', section: 'Category' },
    { key: 'brands', label: 'Beauty brands', icon: '◇', color: 'lilac', section: 'Brand' },
    { key: 'products', label: 'Products', icon: '□', color: 'peach', section: 'Product' },
    { key: 'banners', label: 'Live banners', icon: '▣', color: 'gold', section: 'Banner' },
    { key: 'orders', label: 'Orders', icon: '▤', color: 'rose', section: 'Order' },
    { key: 'payments', label: 'Payments', icon: '$', color: 'lilac', section: 'Payment' },
    { key: 'reviews', label: 'Reviews', icon: '☆', color: 'peach', section: 'Review' },
    { key: 'users', label: 'Customers', icon: '♙', color: 'gold', section: 'User' },
  ]

  return (
    <>
      <div className="welcome-panel">
        <div>
          <p className="eyebrow">YOUR STORE AT A GLANCE</p>
          <h1>A lovely day to grow, <em>Admin.</em></h1>
          <p>Here’s what’s happening across your beauty store.</p>
        </div>
        <div className="welcome-art" aria-hidden="true"><span>✿</span><i>✧</i><b>✽</b></div>
      </div>
      {loadError && <p className="inline-error" role="alert">{loadError}</p>}
      <section className="overview-section">
        <div className="section-heading">
          <div><p className="eyebrow">STORE OVERVIEW</p><h2>Your essentials</h2></div>
          <span className="updated-note"><span /> Connected to your store</span>
        </div>
        <div className="stats-grid">
          {cards.map((card) => (
            <button className="stat-card" key={card.key} onClick={() => onNavigate(card.section)}>
              <span className={`stat-icon ${card.color}`} aria-hidden="true">{card.icon}</span>
              <span className="stat-copy"><span>{card.label}</span><strong>{counts[card.key]}</strong><small>Manage {card.label.toLowerCase()} <b>→</b></small></span>
              <span className="stat-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
      </section>
      <section className="quick-start">
        <div className="quick-flower" aria-hidden="true">✿</div>
        <div><p className="eyebrow">A FRESH START</p><h2>Make your next move</h2><p>Add a new product or keep your collections looking their best.</p></div>
        <div className="quick-actions">
          <button className="button button-primary" onClick={() => onNavigate('Product')}><span>＋</span> Add a product</button>
          <button className="button button-soft" onClick={() => onNavigate('Category')}>Browse categories <span>→</span></button>
        </div>
      </section>
    </>
  )
}

function AdminDashboard({ activeSection, token, onNavigate }) {
  const Page = resourcePages[activeSection]
  return (
    <main className="main-content">
      {Page ? <Page token={token} /> : <Overview token={token} onNavigate={onNavigate} />}
      <Footer />
    </main>
  )
}

export default AdminDashboard
