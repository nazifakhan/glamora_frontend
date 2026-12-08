import ResourceManager from '../ResourceManager'

const columns = [
  { key: 'name', label: 'Customer', searchValue: (row) => `${row.name || ''} ${row.email || ''}`, render: (row) => <span className="product-name">{row.name || '—'}<small>{row.email || ''}</small></span> },
  { key: 'phone', label: 'Phone', render: (row) => row.phone || '—' },
  { key: 'role', label: 'Role', render: (row) => <span className={`status-pill ${row.role === 'admin' ? 'status-approved' : 'status-pending'}`}>{row.role === 'admin' ? 'Admin' : 'Customer'}</span> },
  { key: 'createdAt', label: 'Joined', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' },
]

function User({ token }) {
  return (
    <ResourceManager
      token={token}
      title="Users"
      description="View customer accounts and maintain their contact details."
      endpoint="/users"
      columns={columns}
      canCreate={false}
      canEdit={false}
      canDelete={false}
    />
  )
}

export default User
