import ResourceManager from '../ResourceManager'
import { imageCell, statusCell } from '../resourceHelpers'
import BannerForm from './BannerForm'

const columns = [
  { key: 'image', label: 'Preview', render: (row) => imageCell(row.image, row.title) },
  { key: 'title', label: 'Banner', render: (row) => <span className="product-name">{row.title}<small>{row.subtitle || 'Campaign banner'}</small></span> },
  { key: 'discount', label: 'Offer', render: (row) => row.discount || '—' },
  { key: 'startDate', label: 'Schedule', render: (row) => row.startDate || row.endDate ? `${row.startDate ? new Date(row.startDate).toLocaleDateString() : 'Now'} – ${row.endDate ? new Date(row.endDate).toLocaleDateString() : 'Ongoing'}` : 'Always on' },
  { key: 'status', label: 'Status', render: (row) => statusCell(row.status) },
]

function dateInput(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

function normalize(item) {
  return {
    title: item.title || '',
    subtitle: item.subtitle || '',
    image: item.image || '',
    discount: item.discount || '',
    buttonText: item.buttonText || 'Shop Now',
    buttonLink: item.buttonLink || '',
    startDate: dateInput(item.startDate),
    endDate: dateInput(item.endDate),
    status: item.status !== false,
  }
}

function serialize(values) {
  return {
    title: values.title.trim(),
    subtitle: values.subtitle.trim(),
    image: values.image.trim(),
    discount: values.discount.trim(),
    buttonText: values.buttonText.trim() || 'Shop Now',
    buttonLink: values.buttonLink.trim(),
    startDate: values.startDate || undefined,
    endDate: values.endDate || undefined,
    status: Boolean(values.status),
  }
}

function validate(values) {
  if (!values.title.trim()) return 'Banner title is required.'
  if (!/^https?:\/\/\S+$/i.test(values.image.trim())) return 'Enter a valid banner image URL starting with http:// or https://.'
  if (values.buttonLink && !/^https?:\/\/\S+$/i.test(values.buttonLink.trim())) return 'Enter a valid button link starting with http:// or https://.'
  if (values.startDate && values.endDate && new Date(values.endDate) < new Date(values.startDate)) return 'End date must be on or after the start date.'
  return ''
}

function Banner({ token }) {
  return <ResourceManager token={token} title="Banners" description="Set the scene for every visit with beautiful store campaigns." endpoint="/banners" fields={[]} columns={columns} FormComponent={BannerForm} defaults={{ title: '', subtitle: '', image: '', discount: '', buttonText: 'Shop Now', buttonLink: '', startDate: '', endDate: '', status: true }} normalize={normalize} serialize={serialize} validate={validate} />
}

export default Banner
