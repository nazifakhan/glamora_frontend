import { EntityForm } from '../ResourceManager'

const fields = [
  { name: 'name', label: 'Category name', required: true, placeholder: 'e.g. Skincare', maxLength: 80 },
  { name: 'slug', label: 'URL slug', placeholder: 'auto-generated if blank', maxLength: 100 },
  { name: 'description', label: 'Description', type: 'textarea', wide: true, placeholder: 'A short description for this category…', maxLength: 500 },
  { name: 'image', label: 'Image URL', type: 'url', wide: true, placeholder: 'https://example.com/category.jpg' },
  { name: 'status', label: 'Visibility', type: 'toggle' },
]

function CategoryForm(props) {
  return <EntityForm {...props} fields={fields} />
}

export default CategoryForm
