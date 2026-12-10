export function productPrice(product) {
  return Number(product.discountPrice || product.price || 0)
}

export function productImage(product) {
  return Array.isArray(product.images) ? product.images.find(Boolean) : ''
}

export function productGalleryImages(product, shade) {
  const images = Array.isArray(product.images) ? product.images.filter(Boolean) : []
  const shadeImage = typeof shade?.image === 'string' ? shade.image.trim() : ''
  return shadeImage
    ? [shadeImage, ...images.filter((image) => image !== shadeImage)]
    : images
}
