import { useEffect, useMemo, useState } from 'react'
import { createResource, deleteResource, getResource, updateResource } from '../services/api'

const EMPTY_LOOKUPS = []

function getId(item) {
  return item?._id || item?.id
}

function singularTitle(title) {
  return ({ Categories: 'Category', Brands: 'Brand', Products: 'Product', Coupons: 'Coupon', Banners: 'Banner', Orders: 'Order', Payments: 'Payment', Reviews: 'Review', Users: 'User' })[title] || title
}

export function EntityForm({ fields, values, onChange, onSubmit, onCancel, submitting, error, lookups = {}, children }) {
  return (
    <form className="entity-form" onSubmit={onSubmit} noValidate>
      <div className="form-grid">
        {fields.map((field) => {
          const value = values[field.name] ?? ''
          const options = field.optionsKey ? lookups[field.optionsKey] || [] : field.options || []
          return (
            <label
              className={`field ${field.wide ? 'field-wide' : ''}`}
              key={field.name}
            >
              <span>{field.label}{field.required && <b className="required-mark"> *</b>}</span>
              {field.type === 'textarea' ? (
                <textarea
                  required={field.required}
                  rows={field.rows || 3}
                  maxLength={field.maxLength}
                  placeholder={field.placeholder || ''}
                  value={value}
                  onChange={(event) => onChange(field.name, event.target.value)}
                />
              ) : field.type === 'select' ? (
                <select
                  required={field.required}
                  value={value}
                  onChange={(event) => onChange(field.name, event.target.value)}
                >
                  <option value="">{field.placeholder || `Choose ${field.label.toLowerCase()}`}</option>
                  {options.map((option) => (
                    <option key={option.value ?? option._id} value={option.value ?? option._id}>
                      {option.label ?? option.name}
                    </option>
                  ))}
                </select>
              ) : field.type === 'toggle' ? (
                <span className="toggle-field">
                  <input
                    type="checkbox"
                    checked={Boolean(value)}
                    onChange={(event) => onChange(field.name, event.target.checked)}
                  />
                  <span>{value ? 'Active' : 'Inactive'}</span>
                </span>
              ) : (
                <input
                  type={field.type || 'text'}
                  required={field.required}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  maxLength={field.maxLength}
                  placeholder={field.placeholder || ''}
                  value={value}
                  onChange={(event) => onChange(field.name, event.target.value)}
                />
              )}
              {field.help && <small className="field-help">{field.help}</small>}
            </label>
          )
        })}
      </div>
      {children}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="button button-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="button button-primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

function ResourceManager({ token, title, description, endpoint, columns, FormComponent, defaults, normalize, serialize, validate, lookups: lookupEndpoints = EMPTY_LOOKUPS, canCreate = true, canEdit = true, canDelete = true, renderActions, filterOptions = [], filterRow }) {
  const [rows, setRows] = useState([])
  const [lookups, setLookups] = useState({})
  const [query, setQuery] = useState('')
  const [filterValue, setFilterValue] = useState(filterOptions[0]?.value || '')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [values, setValues] = useState(defaults)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [pageError, setPageError] = useState('')
  const [lookupError, setLookupError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadRows() {
    setLoading(true)
    setPageError('')
    try {
      const data = await getResource(endpoint, token)
      if (!Array.isArray(data)) throw new Error('The server returned an unexpected response.')
      setRows(data)
    } catch (requestError) {
      setPageError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    async function loadData() {
      setLoading(true)
      setPageError('')
      const paths = [endpoint, ...lookupEndpoints.map((lookup) => lookup.endpoint)]
      const results = await Promise.allSettled(paths.map((path) => getResource(path, token)))
      if (!active) return
      const resourceResult = results[0]
      if (resourceResult.status === 'fulfilled' && Array.isArray(resourceResult.value)) {
        setRows(resourceResult.value)
      } else {
        setRows([])
        setPageError(resourceResult.status === 'rejected'
          ? resourceResult.reason.message
          : 'The server returned an unexpected response.')
      }
      const lookupValues = {}
      const lookupErrors = []
      results.slice(1).forEach((result, index) => {
        const key = lookupEndpoints[index].key
        if (result.status === 'fulfilled' && Array.isArray(result.value)) lookupValues[key] = result.value
        else if (result.status === 'rejected') lookupErrors.push(result.reason.message)
      })
      setLookups(lookupValues)
      setLookupError(lookupErrors.join(' '))
      setLoading(false)
    }
    loadData()
    return () => { active = false }
  }, [endpoint, lookupEndpoints, token])

  const filteredRows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return rows.filter((row) => {
      if (filterRow && !filterRow(row, filterValue)) return false
      if (!needle) return true
      return columns.some((column) => {
        const value = column.searchValue ? column.searchValue(row) : row[column.key]
        return String(value ?? '').toLowerCase().includes(needle)
      })
    })
  }, [columns, filterRow, filterValue, query, rows])

  function openCreate() {
    setEditingItem(null)
    setValues({ ...defaults })
    setError('')
    setModalOpen(true)
  }

  function openEdit(item) {
    setEditingItem(item)
    setValues(normalize(item))
    setError('')
    setModalOpen(true)
  }

  async function submitForm(event) {
    event.preventDefault()
    setError('')
    const validationMessage = validate?.(values)
    if (validationMessage) {
      setError(validationMessage)
      return
    }
    setSubmitting(true)
    try {
      const body = serialize(values)
      const id = getId(editingItem)
      if (editingItem) {
        await updateResource(`${endpoint}/${id}`, body, token)
        setNotice(`${singularTitle(title)} updated successfully.`)
      } else {
        await createResource(endpoint, body, token)
        setNotice(`${singularTitle(title)} added successfully.`)
      }
      setModalOpen(false)
      await loadRows()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function removeItem(item) {
    const label = item.name || item.title || item.code || title.slice(0, -1).toLowerCase()
    if (!window.confirm(`Delete “${label}”? This action cannot be undone.`)) return
    setPageError('')
    setNotice('')
    try {
      await deleteResource(`${endpoint}/${getId(item)}`, token)
      setNotice(`${singularTitle(title)} deleted successfully.`)
      await loadRows()
    } catch (requestError) {
      setPageError(requestError.message)
    }
  }

  async function runRowAction(item, action, successMessage) {
    setPageError('')
    setNotice('')
    try {
      await action(item, token)
      setNotice(successMessage)
      await loadRows()
    } catch (requestError) {
      setPageError(requestError.message)
    }
  }

  const visibleError = [pageError, lookupError].filter(Boolean).join(' ')
  const hasActions = Boolean(renderActions || canEdit || canDelete)
  const columnCount = columns.length + 1 + Number(hasActions)
  const resolvedFilterOptions = typeof filterOptions === 'function' ? filterOptions(lookups) : filterOptions

  return (
    <div className="resource-page">
      <section className="page-intro">
        <div className="page-icon" aria-hidden="true">{title === 'Categories' ? '▦' : title === 'Brands' ? '◇' : title === 'Products' ? '□' : title === 'Coupons' ? '％' : '▣'}</div>
        <div className="page-intro-copy">
          <div className="breadcrumbs">Store management <span>/</span> {title}</div>
          <h1>{title} management</h1>
          <p>{description}</p>
        </div>
        <div className="intro-decoration" aria-hidden="true"><span>✿</span><i>✧</i></div>
      </section>

      <section className="resource-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">KEEP YOUR STORE LOVELY</p>
            <h2>{title}</h2>
          </div>
          {canCreate && <button className="button button-primary add-button" onClick={openCreate}><span>＋</span> Add {singularTitle(title)}</button>}
        </div>
        {notice && <div className="success-message" role="status"><span>✓</span> {notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}
        {visibleError && <div className="inline-error" role="alert"><span>!</span> {visibleError}<button onClick={() => { setPageError(''); setLookupError('') }} aria-label="Dismiss error">×</button></div>}
        <div className="table-toolbar">
          <div className="table-count"><span className="count-dot" /> {filteredRows.length} {filteredRows.length === 1 ? 'entry' : 'entries'}</div>
          <div className="table-toolbar-actions">
            {resolvedFilterOptions.length > 0 && (
              <label className="table-filter">
                <span className="visually-hidden">Filter {title.toLowerCase()}</span>
                <select value={filterValue} onChange={(event) => setFilterValue(event.target.value)} aria-label={`Filter ${title.toLowerCase()}`}>
                  {resolvedFilterOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
            )}
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${title.toLowerCase()}…`} aria-label={`Search ${title.toLowerCase()}`} />
              {query && <button onClick={() => setQuery('')} aria-label="Clear search">×</button>}
            </label>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th className="number-column">#</th>{columns.map((column) => <th key={column.key}>{column.label}</th>)}{hasActions && <th className="actions-column">Actions</th>}</tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="table-state" colSpan={columnCount}><span className="spinner" /> Loading {title.toLowerCase()}…</td></tr>
              ) : filteredRows.length ? filteredRows.map((row, index) => (
                <tr key={getId(row) || index}>
                  <td className="row-number">{String(index + 1).padStart(2, '0')}</td>
                  {columns.map((column) => {
                    const raw = column.render ? column.render(row) : row[column.key]
                    return <td key={column.key}>{raw}</td>
                  })}
                  {hasActions && <td>
                    {renderActions ? renderActions(row, (action, successMessage) => runRowAction(row, action, successMessage)) : (
                      <div className="row-actions">
                        {canEdit && <button className="icon-action edit-action" onClick={() => openEdit(row)} aria-label={`Edit ${row.name || row.title || row.code || title}`} title="Edit">✎</button>}
                        {canDelete && <button className="icon-action delete-action" onClick={() => removeItem(row)} aria-label={`Delete ${row.name || row.title || row.code || title}`} title="Delete">⌫</button>}
                      </div>
                    )}
                  </td>}
                </tr>
              )) : (
                <tr><td className="table-state empty-state" colSpan={columnCount}>
                  <span className="empty-flower" aria-hidden="true">✿</span>
                  <strong>{query ? 'Nothing found just yet' : `No ${title.toLowerCase()} yet`}</strong>
                  <span>{query ? 'Try another search.' : canCreate ? `Add your first ${singularTitle(title).toLowerCase()} to get started.` : 'There are no records to show yet.'}</span>
                  {!query && canCreate && <button className="button button-soft" onClick={openCreate}>＋ Add {singularTitle(title)}</button>}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer"><span>Showing {filteredRows.length ? 1 : 0}–{filteredRows.length} of {filteredRows.length} {title.toLowerCase()}</span><span className="table-footer-note">A little organization goes a long way <b>✿</b></span></div>
      </section>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !submitting) setModalOpen(false)
        }}>
          <section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <div><p className="eyebrow">{editingItem ? 'MAKE IT JUST RIGHT' : 'A NEW ADDITION'}</p><h2 id="modal-title">{editingItem ? `Edit ${singularTitle(title).toLowerCase()}` : `Add ${singularTitle(title).toLowerCase()}`}</h2></div>
              <button className="modal-close" onClick={() => setModalOpen(false)} disabled={submitting} aria-label="Close dialog">×</button>
            </div>
            <FormComponent
              values={values}
              lookups={lookups}
              onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
              onSubmit={submitForm}
              onCancel={() => setModalOpen(false)}
              submitting={submitting}
              error={error}
            />
          </section>
        </div>
      )}
    </div>
  )
}

export default ResourceManager
