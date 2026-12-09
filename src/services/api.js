import axios from 'axios'

const DEFAULT_API_URL = import.meta.env.DEV
  ? 'http://127.0.0.1:5000/api'
  : 'https://glamorabackend-jade.vercel.app/api'

export const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, '')
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json' },
  timeout: 20000,
})

export function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong. Please try again.'
}

export async function request(path, { method = 'GET', body, token, headers = {} } = {}) {
  try {
    const response = await apiClient.request({
      url: path,
      method,
      data: body,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    })
    return response.data
  } catch (error) {
    throw new Error(getErrorMessage(error), { cause: error })
  }
}

export function login(credentials) {
  return request('/auth/login', { method: 'POST', body: credentials })
}

export function register(details) {
  return request('/auth/register', { method: 'POST', body: details })
}

export function requestPasswordReset(email) {
  return request('/auth/forgot-password', { method: 'POST', body: { email } })
}

export function verifyPasswordResetCode({ email, code }) {
  return request('/auth/verify-reset-code', { method: 'POST', body: { email, code } })
}

export function resetPassword({ token, password }) {
  return request('/auth/reset-password', { method: 'POST', body: { token, password } })
}

export function getResource(path, token) {
  return request(path, { token })
}

export function createResource(path, data, token) {
  return request(path, { method: 'POST', body: data, token })
}

export function updateResource(path, data, token) {
  return request(path, { method: 'PUT', body: data, token })
}

export function deleteResource(path, token) {
  return request(path, { method: 'DELETE', token })
}
