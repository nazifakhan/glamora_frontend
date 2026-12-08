import { EntityForm } from '../ResourceManager'

const fields = [
  { name: 'title', label: 'Banner title', required: true, placeholder: 'e.g. Your summer glow starts here', maxLength: 120 },
  { name: 'subtitle', label: 'Subtitle', placeholder: 'A little line beneath your headline', maxLength: 180 },
  { name: 'image', label: 'Image URL', type: 'url', required: true, wide: true, placeholder: 'https://example.com/campaign.jpg' },
  { name: 'discount', label: 'Offer label', placeholder: 'e.g. 20% off' },
  { name: 'buttonText', label: 'Button text', placeholder: 'Shop now' },
  { name: 'buttonLink', label: 'Button link', type: 'url', placeholder: 'https://yourstore.com/collection' },
  { name: 'startDate', label: 'Start date', type: 'date' },
  { name: 'endDate', label: 'End date', type: 'date' },
  { name: 'status', label: 'Visibility', type: 'toggle' },
]

function BannerForm(props) {
  return <EntityForm {...props} fields={fields} />
}

export default BannerForm
