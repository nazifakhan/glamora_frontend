import ResourceManager from '../ResourceManager'

const columns = [
  { key: 'product', label: 'Product', render: (row) => row.product?.name || '—' },
  { key: 'user', label: 'Customer', render: (row) => row.user?.name || row.user?.email || '—' },
  { key: 'rating', label: 'Rating', render: (row) => `${row.rating ?? '—'} / 5` },
  { key: 'comment', label: 'Review', render: (row) => <span className="review-comment">{row.comment || '—'}</span> },
  { key: 'createdAt', label: 'Date', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' },
]

function Review({ token }) {
  return (
    <ResourceManager
      token={token}
      title="Reviews"
      description="Customer reviews are published immediately and shown here for reference."
      endpoint="/reviews"
      columns={columns}
      defaults={{}}
      canCreate={false}
      canEdit={false}
      canDelete={false}
    />
  )
}

export default Review
