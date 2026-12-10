import test from 'node:test'
import assert from 'node:assert/strict'
import { productGalleryImages } from './product.js'

test('shade image is shown first with shared product thumbnails retained', () => {
  const product = { images: ['product.jpg', 'shared.jpg'] }
  const shade = { image: 'ruby-red.jpg' }

  assert.deepEqual(productGalleryImages(product, shade), ['ruby-red.jpg', 'product.jpg', 'shared.jpg'])
})

test('duplicate shade image is not repeated in the thumbnail gallery', () => {
  const product = { images: ['ruby-red.jpg', 'shared.jpg'] }
  const shade = { image: 'ruby-red.jpg' }

  assert.deepEqual(productGalleryImages(product, shade), ['ruby-red.jpg', 'shared.jpg'])
})

test('products without shade images keep their existing product image gallery', () => {
  const product = { images: ['product.jpg', 'alternate.jpg'] }

  assert.deepEqual(productGalleryImages(product, undefined), ['product.jpg', 'alternate.jpg'])
  assert.deepEqual(productGalleryImages({ images: [] }, { image: '' }), [])
})
