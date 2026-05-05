// API base URL — uses Vite proxy in dev, direct URL in production
const API_BASE = import.meta.env.VITE_API_URL || '/api'

// ─── Token helpers ──────────────────────────────────────────────────────────
const TOKEN_KEY = 'access_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function isLoggedIn() {
  return !!getToken()
}

// ─── Generic fetch wrapper ──────────────────────────────────────────────────
async function request(endpoint, options = {}) {
  const token = getToken()
  const headers = { ...options.headers }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  // Only set Content-Type for JSON bodies (not for FormData)
  if (options.body && !(options.body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  })

  // 204 No Content (e.g. delete)
  if (response.status === 204) {
    return null
  }

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Ein Fehler ist aufgetreten')
  }

  return data
}

// ─── Auth ───────────────────────────────────────────────────────────────────
export async function register(email, password) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return data
}

export async function login(email, password) {
  // Backend uses OAuth2PasswordRequestForm → x-www-form-urlencoded
  const formData = new URLSearchParams()
  formData.append('username', email)
  formData.append('password', password)

  const data = await request('/auth/login', {
    method: 'POST',
    body: formData,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })

  setToken(data.access_token)
  return data
}

export function logout() {
  removeToken()
}

// ─── Foods CRUD ─────────────────────────────────────────────────────────────
export async function createFood(food, quantity, metricForm) {
  return request('/foods', {
    method: 'POST',
    body: JSON.stringify({
      food,
      quantity: parseFloat(quantity),
      metric_form: metricForm,
    }),
  })
}

export async function getMyFoods() {
  return request('/foods')
}

export async function deleteFood(foodId) {
  return request(`/foods/${foodId}`, {
    method: 'DELETE',
  })
}

// ─── Health ─────────────────────────────────────────────────────────────────
export async function checkHealth() {
  return request('/health')
}
