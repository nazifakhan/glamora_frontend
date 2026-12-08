import { EntityForm } from '../ResourceManager'

const fields = [
  { name: 'name', label: 'Brand name', required: true, placeholder: 'e.g. Rose & Co.', maxLength: 80 },
  { name: 'description', label: 'Description', type: 'textarea', wide: true, placeholder: 'Tell customers a little about this brand…', maxLength: 500 },
  { name: 'logo', label: 'Logo URL', type: 'url', wide: true, placeholder: 'https://example.com/brand-logo.png' },
  { name: 'status', label: 'Visibility', type: 'toggle' },
]

function BrandForm(props) {
  return <EntityForm {...props} fields={fields} />
}

export default BrandForm
