import ResourceManager from '../ResourceManager'
import { imageCell, statusCell } from '../resourceHelpers'
import CategoryForm from './CategoryForm'

const columns = [
  { key: 'image', label: 'Image', render: (row) => imageCell(row.image, row.name) },
  { key: 'name', label: 'Category name' },
  { key: 'description', label: 'Description', render: (row) => row.description || '—' },
  { key: 'status', label: 'Status', render: (row) => statusCell(row.status) },
]

function normalize(item) {
  return {
    name: item.name || '',
    slug: item.slug || '',
    description: item.description || '',
    image: item.image || '',
    status: item.status !== false,
  }
}

function serialize(values) {
  const slug = values.slug.trim() || values.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return { ...values, name: values.name.trim(), slug, description: values.description.trim(), image: values.image.trim() }
}

function validate(values) {
  if (!values.name.trim()) return 'Category name is required.'
  if (values.image && !/^https?:\/\/\S+$/i.test(values.image.trim())) return 'Enter a valid image URL starting with http:// or https://.'
  return ''
}

function Category({ token }) {
  return <ResourceManager token={token} title="Categories" description="Create and curate the collections your customers love." endpoint="/categories" fields={[]} columns={columns} FormComponent={CategoryForm} defaults={{ name: '', slug: '', description: '', image: '', status: true }} normalize={normalize} serialize={serialize} validate={validate} />
}

export default Category
