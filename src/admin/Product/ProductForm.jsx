import { Plus, Trash2 } from 'lucide-react'
import { EntityForm } from '../ResourceManager'

const fields = [
  { name: 'name', label: 'Product name', required: true, placeholder: 'e.g. Dewy Glow Serum', maxLength: 120 },
  { name: 'category', label: 'Category', type: 'select', required: true, optionsKey: 'categories' },
  { name: 'brand', label: 'Brand', type: 'select', required: true, optionsKey: 'brands' },
  { name: 'price', label: 'Price', type: 'number', required: true, min: 0, step: '0.01', placeholder: '0.00' },
  { name: 'discountPrice', label: 'Sale price', type: 'number', min: 0, step: '0.01', placeholder: 'Optional' },
  { name: 'discountPercentage', label: 'Discount (%)', type: 'number', min: 0, max: 100, step: '1', placeholder: '0' },
  { name: 'stock', label: 'Stock quantity', type: 'number', required: true, min: 0, step: '1', placeholder: '0' },
  { name: 'images', label: 'Image URLs', type: 'textarea', wide: true, rows: 2, placeholder: 'Add one image URL per line' },
  { name: 'description', label: 'Description', type: 'textarea', required: true, wide: true, placeholder: 'Describe the product…', maxLength: 1500 },
  { name: 'ingredients', label: 'Ingredients', type: 'textarea', placeholder: 'Separate ingredients with commas' },
  { name: 'skinType', label: 'Skin types', type: 'textarea', placeholder: 'e.g. Dry, Combination' },
  { name: 'status', label: 'Visibility', type: 'toggle' },
]

function parseShades(value) {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name = '', hexCode = '', price = '', stock = '', image = ''] = line.split('|').map((part) => part.trim())
    return { name, hexCode, price, stock, image }
  })
}

function serializeShades(shades) {
  return shades.map(({ name, hexCode, price, stock, image }) => (
    [name, hexCode, price, stock, image].join(' | ')
  )).join('\n')
}

function ShadeEditor({ value, onChange }) {
  const shades = parseShades(value)

  function updateShade(index, field, nextValue) {
    const nextShades = shades.map((shade, shadeIndex) => (
      shadeIndex === index ? { ...shade, [field]: nextValue } : shade
    ))
    onChange('shades', serializeShades(nextShades))
  }

  function addShade() {
    onChange('shades', serializeShades([
      ...shades,
      { name: '', hexCode: '#c94f78', price: '', stock: '0', image: '' },
    ]))
  }

  function removeShade(index) {
    onChange('shades', serializeShades(shades.filter((_, shadeIndex) => shadeIndex !== index)))
  }

  return (
    <section className="shade-editor" aria-labelledby="shade-editor-title">
      <div className="shade-editor-heading">
        <div><h3 id="shade-editor-title">Color options</h3><p>Add a separate image, price, and stock for each shade.</p></div>
        <button type="button" className="button button-outline shade-add-button" onClick={addShade}><Plus size={14} /> Add another color</button>
      </div>
      {shades.map((shade, index) => (
        <fieldset className="shade-editor-row" key={`shade-${index}`}>
          <legend>Shade {index + 1}{shade.name ? ` · ${shade.name}` : ''}</legend>
          <div className="shade-editor-details">
            <label className="field">
              <span>Shade name <b className="required-mark">*</b></span>
              <input required maxLength={60} value={shade.name} onChange={(event) => updateShade(index, 'name', event.target.value)} placeholder="e.g. Ruby Red" />
            </label>
            <label className="field">
              <span>Price <b className="required-mark">*</b></span>
              <input type="number" min="0" step="0.01" required value={shade.price} onChange={(event) => updateShade(index, 'price', event.target.value)} placeholder="0.00" />
            </label>
            <label className="field">
              <span>Stock <b className="required-mark">*</b></span>
              <input type="number" min="0" step="1" required value={shade.stock} onChange={(event) => updateShade(index, 'stock', event.target.value)} placeholder="0" />
            </label>
          </div>
          <div className="shade-image-row">
            <label className="field shade-color-field">
              <span>Shade color <b className="required-mark">*</b></span>
              <span className="shade-color-inputs">
                <input type="color" aria-label={`${shade.name || `Shade ${index + 1}`} color swatch`} value={/^#[0-9a-f]{6}$/i.test(shade.hexCode) ? shade.hexCode : '#c94f78'} onChange={(event) => updateShade(index, 'hexCode', event.target.value)} />
                <input required aria-label={`${shade.name || `Shade ${index + 1}`} hex color`} value={shade.hexCode} onChange={(event) => updateShade(index, 'hexCode', event.target.value)} placeholder="#c94f78" />
              </span>
            </label>
            <label className="field">
              <span>Image URL</span>
              <input type="url" value={shade.image} onChange={(event) => updateShade(index, 'image', event.target.value)} placeholder="https://example.com/shade-image.jpg" />
            </label>
            <button type="button" className="shade-remove-button" onClick={() => removeShade(index)} aria-label={`Remove ${shade.name || `shade ${index + 1}`}`}><Trash2 size={15} /> Remove</button>
          </div>
        </fieldset>
      ))}
      {!shades.length && <p className="shade-editor-empty">No shades added yet.</p>}
    </section>
  )
}

function ProductForm(props) {
  return (
    <EntityForm {...props} fields={fields}>
      <ShadeEditor value={props.values.shades || ''} onChange={props.onChange} />
    </EntityForm>
  )
}

export default ProductForm
