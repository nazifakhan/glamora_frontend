import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { request } from '../services/api'
import {
  CHAT_QUICK_REPLIES,
  classifyChatMessage,
  getFriendlyFallback,
  searchCatalogProducts,
} from '../services/chatbot'
import ChatProductCard from './ChatProductCard'
import './Chatbot.css'

const initialMessages = [
  { role: 'assistant', content: 'Hi, beauty! Tell me what you are looking for and I’ll help you find a lovely match.' },
]

function Chatbot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState(initialMessages)
  const messagesEnd = useRef(null)

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  async function getCatalog(path) {
    return request(path)
  }

  async function answerMessage(message, history) {
    const intent = classifyChatMessage(message)
    if (intent.type === 'reply') return intent
    if (intent.type === 'off-topic') {
      return { reply: getFriendlyFallback(message) }
    }
    if (intent.type === 'ai') {
      const result = await request('/assistant/chat', {
        method: 'POST',
        body: { message, history },
      })
      return { reply: result.reply || getFriendlyFallback(message) }
    }
    if (intent.type === 'categories' || intent.type === 'overview') {
      const categories = (await getCatalog('/categories')).filter((item) => item.status !== false)
      if (!categories.length) return { reply: 'There are no active product categories to show right now.' }
      const categoryNames = [...new Set(categories.map((item) => item.name).filter(Boolean))]
      const intro = intent.type === 'overview' ? 'Our current product categories include' : 'Our active categories are'
      return {
        reply: `${intro}: ${categoryNames.join(', ')}. Tell me what you are looking for and I can find matching products.`,
        links: [{ label: 'Browse all products', to: '/products' }],
      }
    }
    if (intent.type === 'brands') {
      const brands = (await getCatalog('/brands')).filter((item) => item.status !== false)
      const names = [...new Set(brands.map((item) => item.name).filter(Boolean))]
      return names.length
        ? { reply: `Brands currently in our catalog: ${names.join(', ')}. Ask me for products from a particular brand.`, links: [{ label: 'Browse products', to: '/products' }] }
        : { reply: 'There are no active brands to show right now.' }
    }
    if (intent.type === 'coupons') {
      const coupons = await getCatalog('/coupons/available')
      if (!coupons.length) return { reply: 'There are no active coupons available right now. You can check again at checkout.' }
      const details = coupons.map((coupon) => {
        const discount = coupon.discountType === 'percentage'
          ? `${coupon.discountValue}% off`
          : `₹${Number(coupon.discountValue).toLocaleString('en-IN')} off`
        const minimum = Number(coupon.minimumOrderAmount || 0) > 0
          ? ` · Minimum order ₹${Number(coupon.minimumOrderAmount).toLocaleString('en-IN')}`
          : ''
        const maximum = coupon.maximumDiscount != null
          ? ` · Maximum discount ₹${Number(coupon.maximumDiscount).toLocaleString('en-IN')}`
          : ''
        const expiry = new Date(coupon.expiryDate).toLocaleDateString('en-IN')
        return `${coupon.code}: ${discount}${minimum}${maximum} · Valid until ${expiry}`
      })
      return { reply: `Here are the active coupons from our store:\n${details.join('\n')}` }
    }
    if (intent.type === 'products') {
      const [products, categories, brands] = await Promise.all([
        getCatalog('/products'),
        getCatalog('/categories'),
        getCatalog('/brands'),
      ])
      const matches = searchCatalogProducts(
        message,
        products,
        categories.filter((item) => item.status !== false),
        brands.filter((item) => item.status !== false),
      )
      if (!matches.length) {
        return {
          reply: 'I couldn’t find any matching products in the current catalog. Try a different product, brand or budget.',
          links: [{ label: 'Browse all products', to: '/products' }],
        }
      }
      return {
        reply: `Here ${matches.length === 1 ? 'is a product' : 'are products'} from our current catalog that match:`,
        products: matches,
      }
    }
    return { reply: getFriendlyFallback(message) }
  }

  async function sendText(rawMessage) {
    const message = rawMessage.trim()
    if (!message || busy) return

    const nextMessages = [...messages, { role: 'user', content: message }]
    setMessages(nextMessages)
    setInput('')
    setBusy(true)

    try {
      const answer = await answerMessage(
        message,
        nextMessages.slice(-8).map(({ role, content }) => ({ role, content })),
      )
      setMessages((current) => [...current, { role: 'assistant', ...answer }])
    } catch {
      setMessages((current) => [...current, {
        role: 'assistant',
        content: getFriendlyFallback(message),
        links: [{ label: 'Browse products', to: '/products' }],
      }])
    } finally {
      setBusy(false)
    }
  }

  function submitMessage(event) {
    event.preventDefault()
    void sendText(input)
  }

  return (
    <div className="chat-assistant">
      {open && (
        <section className="chat-panel" aria-label="Glamora beauty assistant">
          <header>
            <span className="chat-sparkle"><Sparkles size={17} /></span>
            <div><b>Glamora beauty assistant</b><small>Product help & recommendations</small></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat"><X size={17} /></button>
          </header>
          <div className="chat-messages" role="log" aria-live="polite" aria-label="Conversation">
            {messages.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`chat-message-wrap ${item.role}`}>
                <p className={`chat-message ${item.role}`}>{item.content}</p>
                {item.products?.length > 0 && (
                  <div className="chat-product-list">
                    {item.products.map((product) => <ChatProductCard key={product._id} product={product} />)}
                  </div>
                )}
                {item.links?.length > 0 && (
                  <div className="chat-message-links">
                    {item.links.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
                  </div>
                )}
              </div>
            ))}
            {busy && <p className="chat-message assistant chat-loading"><span aria-hidden="true" />Checking Glamora’s catalog…</p>}
            <div ref={messagesEnd} />
          </div>
          <div className="chat-quick-replies" aria-label="Suggested questions">
            {CHAT_QUICK_REPLIES.map((reply) => (
              <button type="button" key={reply} disabled={busy} onClick={() => void sendText(reply)}>{reply}</button>
            ))}
          </div>
          <form onSubmit={submitMessage}>
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about products or orders…" aria-label="Message the assistant" />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send message"><Send size={16} /></button>
          </form>
          <small className="chat-note">Product details come from our live catalog. Check product labels for ingredient details.</small>
        </section>
      )}
      <button className="chat-launcher" type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close beauty assistant' : 'Open beauty assistant'}>{open ? <X size={21} /> : <><MessageCircle size={21} /><span>Beauty help</span></>}</button>
    </div>
  )
}

export default Chatbot
