import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, PackageCheck, RefreshCw, ShoppingBag, Star } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { request } from '../services/api'
import { productImage } from '../services/product'
import './MyOrders.css'

const orderStages = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']
const cancellationWindow = 48 * 60 * 60 * 1000

function canCancelOrder(order) {
  if (['paid', 'refunded'].includes(order.paymentStatus) || !['pending', 'confirmed', 'processing'].includes(order.orderStatus)) return false
  if (order.orderStatus === 'pending') return true
  const confirmedAt = new Date(order.confirmedAt || order.createdAt).getTime()
  return Number.isFinite(confirmedAt) && Date.now() - confirmedAt <= cancellationWindow
}

function MyOrders() {
  const { token } = useAuth()
  const [searchParams] = useSearchParams()
  const highlightedOrderId = searchParams.get('order')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshCount, setRefreshCount] = useState(0)
  const [error, setError] = useState('')
  const [cancelError, setCancelError] = useState('')
  const [cancellingOrderId, setCancellingOrderId] = useState('')
  const [reviews, setReviews] = useState([])
  const [reviewTarget, setReviewTarget] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewFeedback, setReviewFeedback] = useState({})
  const [reviewLoadError, setReviewLoadError] = useState('')
  const scrolledToOrder = useRef(false)

  useEffect(() => {
    let active = true
    request('/orders/my-orders', { token })
      .then((data) => {
        if (active) {
          setOrders((data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
          setError('')
        }
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => {
        if (active) {
          setLoading(false)
          setRefreshing(false)
        }
      })
    return () => { active = false }
  }, [token, refreshCount])

  useEffect(() => {
    const interval = window.setInterval(() => setRefreshCount((count) => count + 1), 30000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!highlightedOrderId || loading || scrolledToOrder.current) return
    const orderElement = document.getElementById(`order-${highlightedOrderId}`)
    if (orderElement) {
      orderElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
      scrolledToOrder.current = true
    }
  }, [highlightedOrderId, loading, orders])

  useEffect(() => {
    let active = true
    request('/reviews/mine', { token })
      .then((data) => {
        if (active) {
          setReviews(data || [])
          setReviewLoadError('')
        }
      })
      .catch((requestError) => { if (active) setReviewLoadError(requestError.message) })
    return () => { active = false }
  }, [token])

  async function cancelOrder(orderId) {
    if (!window.confirm('Cancel this unpaid order? This action cannot be undone.')) return
    setCancelError('')
    setCancellingOrderId(orderId)
    try {
      const result = await request(`/orders/${orderId}/cancel`, { method: 'POST', token })
      setOrders((current) => current.map((order) => order._id === orderId
        ? { ...order, orderStatus: result.order.orderStatus, cancelledAt: result.order.cancelledAt, updatedAt: result.order.updatedAt }
        : order))
    } catch (requestError) {
      setCancelError(requestError.message)
    } finally {
      setCancellingOrderId('')
    }
  }

  async function submitReview(event, productId) {
    event.preventDefault()
    setReviewSubmitting(true)
    setReviewFeedback((current) => ({ ...current, [productId]: null }))
    try {
      const result = await request('/reviews', {
        method: 'POST',
        body: { product: productId, rating: reviewRating, comment: reviewComment },
        token,
      })
      setReviews((current) => [
        ...current.filter((review) => String(review.product?._id || review.product) !== String(productId)),
        { ...result.review, product: productId },
      ])
      setReviewFeedback((current) => ({
        ...current,
        [productId]: { message: result.message || 'Your review is live', success: true },
      }))
      setReviewTarget('')
      setReviewComment('')
    } catch (requestError) {
      setReviewFeedback((current) => ({ ...current, [productId]: { message: requestError.message, success: false } }))
    } finally {
      setReviewSubmitting(false)
    }
  }

  async function deleteReview(productId, reviewId) {
    if (!window.confirm('Delete your review?')) return
    try {
      await request(`/reviews/mine/${reviewId}`, { method: 'DELETE', token })
      setReviews((current) => current.filter((review) => review._id !== reviewId))
      setReviewFeedback((current) => ({ ...current, [productId]: { message: 'Your review was deleted.', success: true } }))
    } catch (requestError) {
      setReviewFeedback((current) => ({ ...current, [productId]: { message: requestError.message, success: false } }))
    }
  }

  return (
    <section className="store-page orders-page">
      <div className="orders-heading">
        <div className="store-page-heading"><span className="store-kicker">YOUR GLAMORA STORY</span><h1>My orders</h1><p>Track deliveries. Unpaid orders can be cancelled within 48 hours of confirmation; contact support about paid orders.</p></div>
        <button className="orders-refresh" type="button" onClick={() => { setRefreshing(true); setRefreshCount((count) => count + 1) }} disabled={refreshing} aria-label="Refresh order statuses">
          <RefreshCw size={14} className={refreshing ? 'refresh-spinning' : ''} /> {refreshing ? 'Updating…' : 'Refresh status'}
        </button>
      </div>
      {error && <p className="store-error" role="alert">Orders could not be loaded: {error}</p>}
      {cancelError && <p className="store-error" role="alert">Order cancellation failed: {cancelError}</p>}
      {reviewLoadError && <p className="store-error" role="alert">Your review status could not be loaded: {reviewLoadError}</p>}
      {loading ? <div className="store-loading">Loading your orders…</div> : orders.length ? <div className="orders-list">
        {orders.map((order) => {
          const currentStage = orderStages.indexOf(order.orderStatus)
          return <article id={`order-${order._id}`} className={`order-card ${highlightedOrderId === order._id ? 'order-card-highlighted' : ''}`} key={order._id}>
            <div className="order-card-header">
              <div><span>ORDER PLACED</span><b>{new Date(order.createdAt).toLocaleDateString()}</b></div>
              <div><span>ORDER TOTAL</span><b>₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</b></div>
              <div className="order-id-cell"><span>ORDER ID</span><b>{order._id}</b></div>
              <span className={`order-status-pill status-${order.orderStatus || 'pending'}`}>{order.orderStatus || 'pending'}</span>
              <span className={`order-status-pill payment-${order.paymentStatus || 'pending'}`}>Payment {order.paymentStatus || 'pending'}</span>
            </div>
            <div className="order-card-body">
              <div className="order-items-list">
                {(order.items || []).map((item, index) => {
                  const product = item.product && typeof item.product === 'object' ? item.product : null
                  const productId = product?._id || item.product
                  const productReview = reviews.find((review) => String(review.product?._id || review.product) === String(productId))
                  const isReviewing = reviewTarget === String(productId)
                  const feedback = reviewFeedback[String(productId)]
                  return <article className="order-product" key={`${order._id}-${productId || index}`}>
                    <div className="order-product-image">
                      {productImage(product || {}) ? <img src={productImage(product)} alt={item.name} loading="lazy" decoding="async" /> : <ShoppingBag size={24} />}
                    </div>
                    <div className="order-product-info">
                      {productId && product
                        ? <Link className="order-product-name" to={`/products/${productId}`}>{item.name}</Link>
                        : <b className="order-product-name">{item.name}</b>}
                      <p>Qty {item.quantity}{item.shade ? ` · ${item.shade}` : ''}</p>
                      <b className="order-product-price">₹{(Number(item.price || 0) * Number(item.quantity || 0)).toLocaleString('en-IN')}</b>
                      {product && productId && order.orderStatus !== 'cancelled' && (productReview && productReview.status !== 'rejected'
                        ? <div className="customer-review-actions">
                          <p className="review-state">Your review is posted</p>
                          <button className="delete-review-button" type="button" onClick={() => deleteReview(String(productId), productReview._id)}>Delete your review</button>
                        </div>
                        : <button
                          className="add-review-button"
                          type="button"
                          onClick={() => {
                            setReviewTarget(isReviewing ? '' : String(productId))
                            setReviewRating(5)
                            setReviewComment('')
                          }}
                        >{productReview?.status === 'rejected' ? 'Update your review' : 'Add your review'}</button>)}
                      {feedback?.message && <p className={`review-feedback ${feedback.success ? 'success' : ''}`} role={feedback.success ? 'status' : 'alert'}>{feedback.message}</p>}
                      {isReviewing && <form className="order-review-form" onSubmit={(event) => submitReview(event, String(productId))}>
                        <label>Your rating</label>
                        <div className="review-rating-picker" role="group" aria-label="Choose a rating">
                          {[1, 2, 3, 4, 5].map((rating) => <button key={rating} type="button" aria-label={`${rating} star${rating === 1 ? '' : 's'}`} aria-pressed={reviewRating === rating} onClick={() => setReviewRating(rating)}>
                            <Star size={18} fill={rating <= reviewRating ? 'currentColor' : 'none'} />
                          </button>)}
                        </div>
                        <label htmlFor={`review-${order._id}-${productId}`}>Your review</label>
                        <textarea id={`review-${order._id}-${productId}`} required maxLength={1000} value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} placeholder="Share what you think about this product" />
                        <div className="review-form-actions">
                          <button className="store-button" type="submit" disabled={reviewSubmitting}>{reviewSubmitting ? 'Submitting…' : 'Submit review'}</button>
                          <button type="button" onClick={() => setReviewTarget('')}>Cancel</button>
                        </div>
                      </form>}
                    </div>
                  </article>
                })}
              </div>
              <div className="order-card-actions">
                <Link to={`/invoice/${order._id}`}>View invoice <ArrowRight size={13} /></Link>
                {canCancelOrder(order) && <button className="cancel-order-button" type="button" onClick={() => cancelOrder(order._id)} disabled={cancellingOrderId === order._id}>{cancellingOrderId === order._id ? 'Cancelling…' : 'Cancel order'}</button>}
              </div>
            </div>
            <div className="order-tracking">
              <div className="order-tracking-heading"><h3>Order progress</h3><span>Updated {new Date(order.updatedAt || order.createdAt).toLocaleString()}</span></div>
              {order.orderStatus === 'cancelled'
                ? <p className="order-cancelled">This order was cancelled.</p>
                : <ol className="order-timeline" aria-label={`Order status: ${order.orderStatus || 'pending'}`}>
                  {orderStages.map((stage, index) => {
                    const complete = index <= currentStage
                    const current = index === currentStage
                    return <li className={`${complete ? 'complete' : ''} ${current ? 'current' : ''}`} key={stage}>
                      <span className="timeline-marker">{complete && <Check size={11} />}</span>
                      <span className="timeline-label">{stage}</span>
                    </li>
                  })}
                </ol>}
            </div>
          </article>
        })}
      </div> : <div className="orders-empty"><PackageCheck size={34} /><h2>No orders just yet</h2><p>Your next favorite is waiting to be discovered.</p><Link className="store-button" to="/products">Browse beauty</Link></div>}
    </section>
  )
}

export default MyOrders
