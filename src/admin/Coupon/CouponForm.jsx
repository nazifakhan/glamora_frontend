import { EntityForm } from '../ResourceManager'

const fields = [
  { name: 'code', label: 'Coupon code', required: true, placeholder: 'e.g. GLOW20', maxLength: 30 },
  { name: 'discountType', label: 'Discount type', type: 'select', required: true, options: [{ value: 'percentage', label: 'Percentage' }, { value: 'fixed', label: 'Fixed amount' }] },
  { name: 'discountValue', label: 'Discount value', type: 'number', required: true, min: 0.01, step: '0.01', placeholder: 'e.g. 20' },
  { name: 'minimumOrderAmount', label: 'Minimum order', type: 'number', min: 0, step: '0.01', placeholder: 'No minimum' },
  { name: 'maximumDiscount', label: 'Maximum discount', type: 'number', min: 0, step: '0.01', placeholder: 'No maximum' },
  { name: 'expiryDate', label: 'Expiry date', type: 'date', required: true },
  { name: 'usageLimit', label: 'Usage limit', type: 'number', min: 1, step: '1', placeholder: 'Unlimited' },
  { name: 'status', label: 'Visibility', type: 'toggle' },
]

function CouponForm(props) {
  return <EntityForm {...props} fields={fields} />
}

export default CouponForm
