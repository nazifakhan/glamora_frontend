import ResourceManager from '../ResourceManager'
import { imageCell, statusCell } from '../resourceHelpers'
import BrandForm from './BrandForm'

const columns = [
  { key: 'logo', label: 'Logo', render: (row) => imageCell(row.logo, row.name) },
  { key: 'name', label: 'Brand name' },
  { key: 'description', label: 'Description', render: (row) => row.description || '—' },
  { key: 'status', label: 'Status', render: (row) => statusCell(row.status) },
]

function normalize(item) {
  return { name: item.name || '', logo: item.logo || '', description: item.description || '', status: item.status !== false }
}

function serialize(values) {
  return { ...values, name: values.name.trim(), logo: values.logo.trim(), description: values.description.trim() }
}

function validate(values) {
  if (!values.name.trim()) return 'Brand name is required.'
  if (values.logo && !/^https?:\/\/\S+$/i.test(values.logo.trim())) return 'Enter a valid logo URL starting with http:// or https://.'
  return ''
}

function Brand({ token }) {
  return <ResourceManager token={token} title="Brands" description="Celebrate the beauty brands that make your store special." endpoint="/brands" fields={[]} columns={columns} FormComponent={BrandForm} defaults={{ name: '', logo: '', description: '', status: true }} normalize={normalize} serialize={serialize} validate={validate} />
}

export default Brand
