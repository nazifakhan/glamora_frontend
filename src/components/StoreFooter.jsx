import { Link } from 'react-router-dom'
import { Mail, Sparkles } from 'lucide-react'
import './StoreFooter.css'

function StoreFooter() {
  return (
    <footer className="store-footer">
      <div className="store-footer-main">
        <div className="footer-brand">
          <Link to="/" className="store-logo"><span className="store-logo-mark">✿</span><span>Glamora<small>BEAUTY REDEFINED</small></span></Link>
          <p>Beauty that feels like you. Discover your next everyday favorite with Glamora.</p>
          <span><Mail size={15} /> We’re here for your beauty journey.</span>
        </div>
        <div className="footer-links"><h3>Explore</h3><Link to="/products">Shop all</Link><Link to="/categories">Categories</Link><Link to="/brands">Our brands</Link></div>
        <div className="footer-links"><h3>Your Glamora</h3><Link to="/orders">My orders</Link><Link to="/wishlist">Wishlist</Link><Link to="/profile">My profile</Link></div>
        <div className="footer-note"><Sparkles size={18} /><h3>Feel good in your glow</h3><p>Thoughtful beauty picks, made to brighten your day.</p></div>
      </div>
      <div className="store-footer-bottom"><span>© {new Date().getFullYear()} Glamora Beauty. All rights reserved.</span><span>Made for beauty, with care <b>♥</b></span></div>
    </footer>
  )
}

export default StoreFooter
