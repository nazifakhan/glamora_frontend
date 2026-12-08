const normalize = (value) => String(value || '')
  .toLowerCase()
  .replace(/skincare/g, 'skin care')
  .replace(/lipsticks/g, 'lipstick')
  .replace(/[^\p{L}\p{N}₹\s]/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim()

const stopWords = new Set([
  'a', 'about', 'and', 'are', 'available', 'best', 'can', 'for', 'find', 'from',
  'have', 'help', 'i', 'in', 'is', 'me', 'of', 'on', 'please', 'product',
  'products', 'recommend', 'show', 'some', 'suggest', 'the', 'to', 'want',
  'what', 'which', 'with', 'would', 'you', 'your', 'makeup', 'beauty', 'item',
  'items', 'stock', 'currently', 'do', 'there', 'any', 'under', 'below',
  'less', 'than', 'up', 'within', 'budget', 'price', 'maximum', 'max',
])

export const CHAT_QUICK_REPLIES = [
  'Recommend a lipstick',
  'Show skincare products',
  'Products under ₹1000',
  'Which products are available?',
  'Show active coupons',
  'How can I track my order?',
]

const faq = (reply, links = []) => ({ type: 'reply', reply, links })

export function classifyChatMessage(message) {
  const text = normalize(message)

  if (/^(hi|hello|hey|good morning|good afternoon|good evening|morning|evening)( there| glamora| beauty)?$/.test(text)) {
    return faq('Hi! Welcome to Glamora. I can help you find beauty products or answer questions about shopping and your account.')
  }
  if (/\bhow are you\b|\bhow is it going\b|\bhow s it going\b/.test(text)) {
    return faq("I'm doing well, thank you! What can I help you find at Glamora?")
  }
  if (/\b(thank you|thanks|many thanks)\b/.test(text)) {
    return faq("You're very welcome! Let me know if you need anything else.")
  }
  if (/\b(bye|goodbye|see you|talk to you later)\b/.test(text)) {
    return faq('Goodbye! Thanks for visiting Glamora. Have a lovely day.')
  }
  if (/\bwhat is glamora\b|\babout glamora\b|\btell me about glamora\b/.test(text)) {
    return faq('Glamora is your beauty store for makeup and skincare favorites. I can help you browse products, orders, coupons and account options.', [{ label: 'Shop products', to: '/products' }])
  }
  if (/\bwhat (kind of )?products do you sell\b|\bwhat do you sell\b|\bproduct range\b/.test(text)) {
    return { type: 'overview' }
  }
  if (/\b(register|sign up|create an account)\b/.test(text) && /\b(login|log in|sign in|account|register|sign up|create)\b/.test(text)) {
    return faq('Create an account on the registration page, or sign in with your email and password. You can browse products without signing in.', [
      { label: 'Create account', to: '/register' },
      { label: 'Sign in', to: '/login' },
    ])
  }
  if (/\b(login|log in|sign in)\b/.test(text)) {
    return faq('Sign in with your registered email and password. If you have forgotten your password, use the Forgot Password option.', [
      { label: 'Sign in', to: '/login' },
      { label: 'Forgot password', to: '/reset-password' },
    ])
  }
  if (/\b(place|make|put|create)\b.{0,30}\b(order|purchase)\b|\bhow (do|can) i order\b/.test(text)) {
    return faq('Add products to your bag, open checkout, enter your delivery details and choose a payment method to place your order.', [
      { label: 'Shop products', to: '/products' },
      { label: 'View bag', to: '/cart' },
    ])
  }
  if (/\b(track|check|see|find)\b.{0,25}\b(order|delivery|shipment)\b|\border status\b/.test(text)) {
    return faq('Sign in and open My orders to see the latest status of your order.', [{ label: 'My orders', to: '/orders' }])
  }
  if (/\b(reset|forgot|change)\b.{0,25}\bpassword\b|\bpassword\b.{0,25}\b(reset|forgot)\b/.test(text)) {
    return faq('On the sign-in page, choose “Forgot Password?” and enter your registered email. Use the secure link we email you to choose a new password.', [
      { label: 'Reset password', to: '/reset-password' },
    ])
  }
  if (/\b(payment options|payment methods|how can i pay|ways to pay)\b/.test(text)) {
    return faq('Checkout offers cash on delivery and, where secure online payment is enabled, card, UPI and net banking through Razorpay.')
  }
  if (/\b(coupon|promo code|discount code)\b/.test(text) && /\b(apply|use|redeem|enter)\b/.test(text)) {
    return faq('Enter your coupon code in the coupon section at checkout and apply it before placing your order.', [{ label: 'Go to checkout', to: '/checkout' }])
  }
  if (/\b(coupon|promo code|discount code)\b/.test(text)) {
    return { type: 'coupons' }
  }
  if (/\b(categories|category|collections)\b/.test(text) && /\b(show|list|available|what|which|have|sell)\b/.test(text)) {
    return { type: 'categories' }
  }
  if (/\bbrands?\b/.test(text) && /\b(show|list|available|what|which|have|sell|from)\b/.test(text)) {
    return { type: 'brands' }
  }
  if (/\b(products?|makeup|skin care|lipstick|lip gloss|lip balm|foundation|concealer|mascara|eyeliner|eyeshadow|blush|serum|cleanser|moisturi[sz]er|face wash|nail polish)\b/.test(text)
    || /\b(do you have|are there|is there|have you got)\b/.test(text)
    || /\b(under|below|less than|up to|upto|within|budget)\b/.test(text)
    || /\bproducts?\b.{0,30}\bfrom\b/.test(text)) {
    return { type: 'products' }
  }
  if (/\b(makeup|beauty|skincare|skin care|cosmetic|lip|eye|foundation|mascara|order|delivery|shipping|payment|account|register|login|password|cart|wishlist|coupon|brand|product|glamora|ingredient|routine|shade)\b/.test(text)) {
    return { type: 'ai' }
  }
  return { type: 'off-topic' }
}

function getPriceLimit(message) {
  const match = String(message).match(/\b(?:under|below|less than|up to|upto|within|max(?:imum)?|budget(?: of)?)\s*(?:₹|rs\.?\s*)?([\d,]+(?:\.\d+)?)/i)
  return match ? Number(match[1].replace(/,/g, '')) : null
}

function getSearchTerms(message, brand, category) {
  let text = normalize(message)
  const limitPattern = /\b(?:under|below|less than|up to|upto|within|max(?:imum)?|budget(?: of)?)\s*(?:₹|rs\.?\s*)?[\d,]+(?:\.\d+)?/i
  text = text.replace(limitPattern, ' ')
  if (brand) text = text.replace(normalize(brand.name), ' ')
  if (category) text = text.replace(normalize(category.name), ' ')
  return text.split(' ').filter((word) => word && !stopWords.has(word) && !/^\d+$/.test(word))
}

export function searchCatalogProducts(message, products, categories = [], brands = []) {
  const text = normalize(message)
  const brand = brands
    .filter((item) => item?.name && text.includes(normalize(item.name)))
    .sort((a, b) => normalize(b.name).length - normalize(a.name).length)[0]
  const category = categories
    .filter((item) => item?.name && text.includes(normalize(item.name)))
    .sort((a, b) => normalize(b.name).length - normalize(a.name).length)[0]
  const maxPrice = getPriceLimit(message)
  const terms = getSearchTerms(message, brand, category)
  const asksForAvailable = /\b(available|in stock|ready to ship)\b/.test(text)

  return (products || [])
    .filter((product) => product?.status !== false)
    .map((product) => {
      const price = Number(product.discountPrice || product.price || 0)
      const stock = Number(product.stock || 0)
      const productBrand = normalize(product.brand?.name || '')
      const productCategory = normalize(product.category?.name || '')
      const searchable = normalize([
        product.name,
        product.description,
        productBrand,
        productCategory,
        ...(product.ingredients || []),
      ].filter(Boolean).join(' '))
      const matchingTerms = terms.filter((term) => searchable.includes(term)).length
      return { product, price, stock, productBrand, productCategory, searchable, matchingTerms }
    })
    .filter(({ price, stock, productBrand, productCategory, matchingTerms }) => {
      if (maxPrice != null && price > maxPrice) return false
      if (asksForAvailable && stock <= 0) return false
      if (brand && !productBrand.includes(normalize(brand.name))) return false
      if (category && !productCategory.includes(normalize(category.name))) return false
      if (terms.length && matchingTerms / terms.length < 0.5) return false
      return true
    })
    .sort((a, b) => b.matchingTerms - a.matchingTerms || b.stock - a.stock || a.price - b.price)
    .slice(0, 5)
    .map(({ product }) => product)
}

export function getFriendlyFallback(message) {
  const intent = classifyChatMessage(message)
  if (intent.type === 'off-topic') {
    return 'I can help with Glamora beauty products, shopping, orders and account questions. What would you like to know?'
  }
  if (['products', 'categories', 'brands', 'coupons', 'overview'].includes(intent.type)) {
    return 'I can’t reach the live Glamora catalog right now. Please try again shortly or browse the shop.'
  }
  return 'I can’t reach the Glamora assistant right now. Please try again shortly, or browse our products while we reconnect.'
}
