import { EntityForm } from '../ResourceManager'

const fields = [
  { name: 'name', label: 'Product name', required: true, placeholder: 'e.g. Dewy Glow Serum', maxLength: 120 },
  { name: 'category', label: 'Category', type: 'select', required: true, optionsKey: 'categories' },
  { name: 'brand', label: 'Brand', type: 'select', required: true, optionsKey: 'brands' },
  { name: 'price', label: 'Price', type: 'number', required: true, min: 0, step: '0.01', placeholder: '0.00' },
  { name: 'discountPrice', label: 'Sale price', type: 'number', min: 0, step: '0.01', placeholder: 'Optional' },
  { name: 'discountPercentage', label: 'Discount (%)', type: 'number', min: 0, max: 100, step: '1', placeholder: '0' },
  { name: 'stock', label: 'Stock quantity', type: 'number', required: true, min: 0, step: '1', placeholder: '0' },
  { name: 'shades', label: 'Color options', type: 'textarea', wide: true, rows: 4, placeholder: 'Ruby Red | #c62845 | 799 | 12 | https://example.com/ruby-red.jpg', help: 'One option per line: shade name | hex color | price | stock | image URL (optional)' },
  { name: 'images', label: 'Image URLs', type: 'textarea', wide: true, rows: 2, placeholder: 'Add one image URL per line' },
  { name: 'description', label: 'Description', type: 'textarea', required: true, wide: true, placeholder: 'Describe the product…', maxLength: 1500 },
  { name: 'ingredients', label: 'Ingredients', type: 'textarea', placeholder: 'Separate ingredients with commas' },
  { name: 'skinType', label: 'Skin types', type: 'textarea', placeholder: 'e.g. Dry, Combination' },
  { name: 'status', label: 'Visibility', type: 'toggle' },
]

function ProductForm(props) {
  return <EntityForm {...props} fields={fields} />
}

export default ProductForm
