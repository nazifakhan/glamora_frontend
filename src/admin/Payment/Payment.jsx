import ResourceManager from '../ResourceManager'
import { currencyCell } from '../resourceHelpers'

const columns = [
  { key: '_id', label: 'Payment', render: (row) => <span className="product-name">#{String(row._id).slice(-7).toUpperCase()}</span> },
  { key: 'order', label: 'Order', render: (row) => row.order?._id ? `#${String(row.order._id).slice(-7).toUpperCase()}` : '—' },
  { key: 'user', label: 'Customer', render: (row) => row.user?.name || row.user?.email || '—' },
  { key: 'amount', label: 'Amount', render: (row) => currencyCell(row.amount) },
  { key: 'method', label: 'Method', render: (row) => row.method || '—' },
  { key: 'transactionId', label: 'Transaction', render: (row) => row.transactionId || '—' },
  { key: 'status', label: 'Status', render: (row) => <span className={`status-pill status-${row.status || 'pending'}`}>{row.status || 'pending'}</span> },
  { key: 'createdAt', label: 'Date', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' },
]

function Payment({ token }) {
  return (
    <ResourceManager
      token={token}
      title="Payments"
      description="View payment methods, transactions, and payment status."
      endpoint="/payments"
      columns={columns}
      defaults={{}}
      canCreate={false}
      canEdit={false}
      canDelete={false}
    />
  )
}

export default Payment
