import { createElement } from 'react'

function imageUrl(item) {
  if (typeof item === 'string') return item
  if (Array.isArray(item)) return item[0] || ''
  return item?.image || item?.logo || item?.images?.[0] || ''
}

export function imageCell(value, alt = 'Product') {
  const src = imageUrl(value)
  return src
    ? createElement('img', {
      className: 'table-thumb',
      src,
      alt,
      loading: 'lazy',
      onError: (event) => { event.currentTarget.style.display = 'none' },
    })
    : createElement('span', { className: 'table-thumb-placeholder', 'aria-label': 'No image' }, '✿')
}

export function statusCell(status) {
  const active = status !== false && status !== 'false'
  return createElement(
    'span',
    { className: `status-pill ${active ? 'status-active' : 'status-inactive'}` },
    createElement('span'),
    active ? 'Active' : 'Inactive',
  )
}

export function currencyCell(value) {
  return value == null ? '—' : `₹${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
}
