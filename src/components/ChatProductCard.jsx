import { Link } from 'react-router-dom'
import './ChatProductCard.css'

function ChatProductCard({ product }) {
  const image = product.images?.find(Boolean)
  const price = Number(product.discountPrice || product.price || 0)
  const regularPrice = Number(product.price || 0)
  const stock = Number(product.stock || 0)
  const hasSalePrice = price > 0 && price < regularPrice

  return (
    <article className="chat-product-card">
      <Link to={`/products/${product._id}`} aria-label={`View ${product.name}`}>
        <div className="chat-product-image">
          {image ? <img src={image} alt={product.name} loading="lazy" /> : <span>Image unavailable</span>}
        </div>
        <div className="chat-product-details">
          {product.brand?.name && <small className="chat-product-brand">{product.brand.name}</small>}
          <strong>{product.name}</strong>
          <span className="chat-product-prices">
            <b>₹{price.toLocaleString('en-IN')}</b>
            {hasSalePrice && <del>₹{regularPrice.toLocaleString('en-IN')}</del>}
          </span>
          <small>{stock > 0 ? `${stock} in stock` : 'Out of stock'}</small>
          <span className="chat-product-link">View product →</span>
        </div>
      </Link>
    </article>
  )
}

export default ChatProductCard
