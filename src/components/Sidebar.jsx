const navigation = [
  { label: 'Dashboard', icon: '⌂' },
  { label: 'Category', icon: '▦' },
  { label: 'Brand', icon: '◇' },
  { label: 'Product', icon: '□' },
  { label: 'Coupon', icon: '％' },
  { label: 'Banner', icon: '▣' },
  { label: 'Order', icon: '▤' },
  { label: 'Payment', icon: '$' },
  { label: 'Review', icon: '☆' },
  { label: 'User', icon: '♙' },
]

function Sidebar({ activeSection, onNavigate }) {
  return (
    <aside className="sidebar">
      <button className="brand-lockup" onClick={() => onNavigate('Dashboard')} aria-label="Glamora admin home">
        <span className="brand-emblem">✿</span>
        <span className="brand-name">Glamora</span>
        <span className="brand-tagline">Beauty redefined</span>
      </button>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Admin sections">
        {navigation.map((item) => (
          <button
            className={`nav-item ${activeSection === item.label ? 'active' : ''}`}
            key={item.label}
            onClick={() => onNavigate(item.label)}
            title={item.label}
            aria-current={activeSection === item.label ? 'page' : undefined}
          >
            <span className="nav-icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
            {activeSection === item.label && <span className="nav-current" aria-hidden="true" />}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-help-icon">✦</div>
        <p>Need a little help?</p>
        <span>Your beauty business, beautifully managed.</span>
      </div>
      <div className="sidebar-version">GLAMORA ADMIN <span>·</span> 1.0</div>
    </aside>
  )
}

export default Sidebar
