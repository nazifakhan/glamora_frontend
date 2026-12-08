export function productPrice(product) {
  return Number(product.discountPrice || product.price || 0)
}

export function productImage(product) {
  return Array.isArray(product.images) ? product.images.find(Boolean) : ''
}
