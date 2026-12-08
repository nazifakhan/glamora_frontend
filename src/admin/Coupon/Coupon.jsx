import ResourceManager from '../ResourceManager'
import { currencyCell, statusCell } from '../resourceHelpers'
import CouponForm from './CouponForm'

const columns = [
  { key: 'code', label: 'Code', render: (row) => <span className="coupon-code">{row.code}</span> },
  { key: 'discountType', label: 'Offer', render: (row) => row.discountType === 'percentage' ? `${row.discountValue}%` : `${currencyCell(row.discountValue)} off` },
  { key: 'minimumOrderAmount', label: 'Minimum order', render: (row) => currencyCell(row.minimumOrderAmount || 0) },
  { key: 'expiryDate', label: 'Expires', render: (row) => row.expiryDate ? new Date(row.expiryDate).toLocaleDateString() : '—' },
  { key: 'usageLimit', label: 'Redemptions', render: (row) => `${row.usedCount || 0}${row.usageLimit ? ` / ${row.usageLimit}` : ''}` },
  { key: 'status', label: 'Status', render: (row) => statusCell(row.status) },
]

function dateInput(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

function normalize(item) {
  return {
    code: item.code || '',
    discountType: item.discountType || 'percentage',
    discountValue: item.discountValue ?? '',
    minimumOrderAmount: item.minimumOrderAmount ?? 0,
    maximumDiscount: item.maximumDiscount ?? '',
    expiryDate: dateInput(item.expiryDate),
    usageLimit: item.usageLimit ?? '',
    status: item.status !== false,
  }
}

function serialize(values) {
  const optionalNumber = (value) => value === '' ? undefined : Number(value)
  const expiryDate = new Date(`${values.expiryDate}T23:59:59.999`)
  return {
    code: values.code.trim().toUpperCase(),
    discountType: values.discountType,
    discountValue: Number(values.discountValue),
    minimumOrderAmount: Number(values.minimumOrderAmount || 0),
    maximumDiscount: optionalNumber(values.maximumDiscount),
    expiryDate: expiryDate.toISOString(),
    usageLimit: optionalNumber(values.usageLimit),
    status: Boolean(values.status),
  }
}

function validate(values) {
  if (!values.code.trim()) return 'Coupon code is required.'
  if (!values.discountType) return 'Choose a discount type.'
  if (!Number.isFinite(Number(values.discountValue)) || Number(values.discountValue) <= 0) return 'Discount value must be greater than zero.'
  if (values.discountType === 'percentage' && Number(values.discountValue) > 100) return 'Percentage discount cannot exceed 100%.'
  if (!values.expiryDate) return 'An expiry date is required.'
  const expiry = new Date(`${values.expiryDate}T23:59:59`)
  if (expiry <= new Date()) return 'Expiry date must be in the future.'
  if (values.minimumOrderAmount !== '' && (!Number.isFinite(Number(values.minimumOrderAmount)) || Number(values.minimumOrderAmount) < 0)) return 'Enter a valid minimum order amount.'
  if (values.maximumDiscount !== '' && (!Number.isFinite(Number(values.maximumDiscount)) || Number(values.maximumDiscount) < 0)) return 'Enter a valid maximum discount.'
  if (values.usageLimit !== '' && (!Number.isInteger(Number(values.usageLimit)) || Number(values.usageLimit) < 1)) return 'Usage limit must be a whole number greater than zero.'
  return ''
}

function Coupon({ token }) {
  return <ResourceManager token={token} title="Coupons" description="Share a little extra joy with thoughtful offers and promotions." endpoint="/coupons" fields={[]} columns={columns} FormComponent={CouponForm} defaults={{ code: '', discountType: 'percentage', discountValue: '', minimumOrderAmount: 0, maximumDiscount: '', expiryDate: '', usageLimit: '', status: true }} normalize={normalize} serialize={serialize} validate={validate} />
}

export default Coupon
