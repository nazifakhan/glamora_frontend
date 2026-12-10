import ResourceManager from '../ResourceManager'
import { currencyCell, imageCell, statusCell } from '../resourceHelpers'
import ProductForm from './ProductForm'

const columns = [
  { key: 'images', label: 'Image', render: (row) => imageCell(row.images, row.name) },
  { key: 'name', label: 'Product', render: (row) => <span className="product-name">{row.name}<small>{row.brand?.name || 'Beauty essential'}</small></span> },
  { key: 'category', label: 'Category', render: (row) => row.category?.name || '—' },
  { key: 'price', label: 'Price', render: (row) => currencyCell(row.discountPrice || row.price) },
  { key: 'shades', label: 'Colors', render: (row) => row.shades?.length ? <span className="shade-list">{row.shades.map((shade) => <span className="shade-option" key={shade._id || shade.name}><i style={{ backgroundColor: shade.hexCode || '#eee' }} />{shade.name} <small>{currencyCell(shade.price ?? row.discountPrice ?? row.price)}</small></span>)}</span> : '—' },
  { key: 'stock', label: 'Stock', render: (row) => <span className={Number(row.stock) < 5 ? 'stock-low' : 'stock-normal'}>{row.stock ?? 0} in stock</span> },
  { key: 'status', label: 'Status', render: (row) => statusCell(row.status) },
]

const productLookups = [
  { key: 'categories', endpoint: '/categories' },
  { key: 'brands', endpoint: '/brands' },
]

function categoryFilterOptions(lookups) {
  return [
    { value: '', label: 'All categories' },
    ...(lookups.categories || []).map((category) => ({
      value: category._id || category.id,
      label: category.name,
    })),
  ]
}

function matchesCategory(product, categoryId) {
  if (!categoryId) return true
  const productCategoryId = product.category?._id || product.category?.id || product.category
  return productCategoryId === categoryId
}

function normalize(item) {
  return {
    name: item.name || '',
    category: item.category?._id || item.category || '',
    brand: item.brand?._id || item.brand || '',
    price: item.price ?? '',
    discountPrice: item.discountPrice ?? '',
    discountPercentage: item.discountPercentage ?? 0,
    stock: item.stock ?? 0,
    shades: Array.isArray(item.shades) ? item.shades.map((shade) => [
      shade.name || '',
      shade.hexCode || '',
      shade.price ?? item.discountPrice ?? item.price ?? '',
      shade.stock ?? 0,
      shade.image || '',
    ].join(' | ')).join('\n') : '',
    images: Array.isArray(item.images) ? item.images.join('\n') : '',
    description: item.description || '',
    ingredients: Array.isArray(item.ingredients) ? item.ingredients.join(', ') : '',
    skinType: Array.isArray(item.skinType) ? item.skinType.join(', ') : '',
    status: item.status !== false,
  }
}

function serialize(values) {
  const optionalNumber = (value) => value === '' ? undefined : Number(value)
  const splitValues = (value) => value.split(/[,\n]/).map((part) => part.trim()).filter(Boolean)
  const shades = values.shades.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name, hexCode, price, stock, image] = line.split('|').map((part) => part.trim())
    return { name, hexCode, price: Number(price), stock: Number(stock || 0), ...(image ? { image } : {}) }
  })
  return {
    name: values.name.trim(),
    category: values.category,
    brand: values.brand,
    price: Number(values.price),
    discountPrice: optionalNumber(values.discountPrice),
    discountPercentage: Number(values.discountPercentage || 0),
    stock: Number(values.stock),
    shades,
    images: splitValues(values.images),
    description: values.description.trim(),
    ingredients: splitValues(values.ingredients),
    skinType: splitValues(values.skinType),
    status: Boolean(values.status),
  }
}

function validate(values) {
  if (!values.name.trim()) return 'Product name is required.'
  if (!values.description.trim()) return 'Product description is required.'
  if (!values.category || !values.brand) return 'Choose both a category and a brand.'
  if (values.price === '' || !Number.isFinite(Number(values.price)) || Number(values.price) < 0) return 'Enter a valid product price.'
  if (values.discountPrice !== '' && (!Number.isFinite(Number(values.discountPrice)) || Number(values.discountPrice) < 0)) return 'Enter a valid sale price.'
  if (values.discountPrice !== '' && Number(values.discountPrice) > Number(values.price)) return 'Sale price cannot be higher than the regular price.'
  if (values.discountPercentage !== '' && (Number(values.discountPercentage) < 0 || Number(values.discountPercentage) > 100)) return 'Discount must be between 0 and 100%.'
  if (values.stock === '' || !Number.isInteger(Number(values.stock)) || Number(values.stock) < 0) return 'Stock must be a whole number of 0 or more.'
  const shadeLines = values.shades.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  for (const line of shadeLines) {
    const [name, hexCode, price, stock, image] = line.split('|').map((part) => part.trim())
    if (!name || !/^#[0-9a-f]{6}$/i.test(hexCode || '')) return 'Each color option needs a name and a valid 6-digit hex color.'
    if (price === undefined || price === '' || !Number.isFinite(Number(price)) || Number(price) < 0) return 'Each color option needs a valid price of 0 or more.'
    if (stock !== undefined && stock !== '' && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) return 'Color option stock must be a whole number of 0 or more.'
    if (image && !/^https?:\/\/\S+$/i.test(image)) return 'Each shade image must be a valid URL starting with http:// or https://.'
  }
  const images = values.images.split(/[\n,]/).map((value) => value.trim()).filter(Boolean)
  if (images.some((value) => !/^https?:\/\/\S+$/i.test(value))) return 'Each image must be a valid URL starting with http:// or https://.'
  return ''
}

function Product({ token }) {
  return <ResourceManager token={token} title="Products" description="Keep your beauty shelves stocked with all the good things." endpoint="/products" fields={[]} columns={columns} FormComponent={ProductForm} defaults={{ name: '', category: '', brand: '', price: '', discountPrice: '', discountPercentage: 0, stock: 0, shades: '', images: '', description: '', ingredients: '', skinType: '', status: true }} normalize={normalize} serialize={serialize} validate={validate} lookups={productLookups} filterOptions={categoryFilterOptions} filterRow={(product, categoryId) => matchesCategory(product, categoryId)} />
}

export default Product
