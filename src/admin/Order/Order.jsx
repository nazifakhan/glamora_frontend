import ResourceManager from '../ResourceManager'
import { currencyCell } from '../resourceHelpers'
import { updateResource } from '../../services/api'

const orderStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
const paymentFilters = [
  { value: 'all', label: 'All orders' },
  { value: 'pending', label: 'Payment pending' },
  { value: 'paid', label: 'Payment successful' },
]

const columns = [
  { key: '_id', label: 'Order', render: (row) => <span className="product-name">#{String(row._id).slice(-7).toUpperCase()}</span> },
  { key: 'user', label: 'Customer', render: (row) => row.user?.name || row.user?.email || '—' },
  { key: 'items', label: 'Items', render: (row) => `${row.items?.length || 0} items` },
  {
    key: 'shippingAddress',
    label: 'Shipping address',
    searchValue: (row) => {
      const address = row.shippingAddress || {}
      return [address.name, address.phone, address.street, address.city, address.state, address.pincode].filter(Boolean).join(' ')
    },
    render: (row) => {
      const address = row.shippingAddress || {}
      const location = [address.street, address.city, address.state, address.pincode].filter(Boolean).join(', ')
      return (
        <span className="product-name">
          {address.name || '—'}
          {location && <small>{location}</small>}
          {address.phone && <small>Phone: {address.phone}</small>}
        </span>
      )
    },
  },
  { key: 'totalAmount', label: 'Total', render: (row) => currencyCell(row.totalAmount) },
  { key: 'paymentStatus', label: 'Payment', render: (row) => <span className={`status-pill status-${row.paymentStatus || 'pending'}`}>{row.paymentStatus === 'paid' ? 'successful' : row.paymentStatus || 'pending'}</span> },
  { key: 'orderStatus', label: 'Status', render: (row) => <span className={`status-pill status-${row.orderStatus || 'pending'}`}>{row.orderStatus || 'pending'}</span> },
  { key: 'createdAt', label: 'Placed', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' },
]

function matchesPaymentFilter(row, filter) {
  if (filter === 'pending') return row.paymentStatus === 'pending'
  if (filter === 'paid') return row.paymentStatus === 'paid'
  return true
}

function Order({ token }) {
  return (
    <ResourceManager
      token={token}
      title="Orders"
      description="Review customer orders and keep fulfillment moving."
      endpoint="/orders"
      columns={columns}
      filterOptions={paymentFilters}
      filterRow={matchesPaymentFilter}
      defaults={{}}
      canCreate={false}
      canEdit={false}
      canDelete={false}
      renderActions={(row, runAction) => (
        <div className="order-actions">
          <select
            className="row-status-select"
            value={row.orderStatus || 'pending'}
            aria-label={`Update order ${String(row._id).slice(-7)} status`}
            onChange={(event) => {
              const orderStatus = event.target.value
              runAction(
                (order, authToken) => updateResource(`/orders/${order._id}/status`, { orderStatus }, authToken),
                'Order status updated.',
              )
            }}
          >
            {orderStatuses.map((status) => <option value={status} key={status}>{status}</option>)}
          </select>
          {row.paymentStatus === 'pending' && row.paymentMethod === 'COD' && row.orderStatus !== 'cancelled' && (
            <button
              type="button"
              className="payment-action"
              onClick={() => runAction(
                (order, authToken) => updateResource(`/orders/${order._id}/payment-status`, {}, authToken),
                'COD payment marked successful.',
              )}
            >
              Mark paid
            </button>
          )}
        </div>
      )}
    />
  )
}

export default Order
