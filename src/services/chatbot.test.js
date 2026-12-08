import assert from 'node:assert/strict'
import test from 'node:test'
import { classifyChatMessage, getFriendlyFallback, searchCatalogProducts } from './chatbot.js'

test('recognizes greetings and common account questions', () => {
  assert.equal(classifyChatMessage('Good Morning').type, 'reply')
  assert.match(classifyChatMessage('How can I reset my password?').reply, /registered email/i)
  assert.match(classifyChatMessage('How do I track my order?').reply, /My orders/i)
})

test('separates product searches from FAQs and unrelated questions', () => {
  assert.equal(classifyChatMessage('Recommend a lipstick').type, 'products')
  assert.equal(classifyChatMessage('How can I apply a coupon?').type, 'reply')
  assert.equal(classifyChatMessage('What is the weather today?').type, 'off-topic')
})

test('searches catalog records by brand, sale price and real stock fields', () => {
  const products = [
    { _id: 'p1', name: 'Superstay Lipstick', brand: { name: 'Maybelline' }, category: { name: 'Lips' }, price: 1200, discountPrice: 899, stock: 4, status: true },
    { _id: 'p2', name: 'Lip Gloss', brand: { name: 'Maybelline' }, category: { name: 'Lips' }, price: 500, stock: 0, status: true },
    { _id: 'p3', name: 'Lipstick', brand: { name: 'Other Brand' }, category: { name: 'Lips' }, price: 700, stock: 3, status: true },
  ]
  const results = searchCatalogProducts('Maybelline lipstick under ₹1000', products, [], [{ name: 'Maybelline' }])
  assert.deepEqual(results.map((product) => product._id), ['p1'])
  assert.deepEqual(searchCatalogProducts('Which products are available?', products).map((product) => product._id), ['p1', 'p3'])
})

test('provides a helpful fallback when the assistant service is unavailable', () => {
  assert.match(getFriendlyFallback('Recommend a lipstick'), /try again shortly/i)
  assert.match(getFriendlyFallback('Tell me a joke'), /Glamora beauty products/i)
})
