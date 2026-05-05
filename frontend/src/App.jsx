import { useState, useEffect, useMemo } from 'react'
import { isLoggedIn, logout, createFood } from './services/api.js'
import AuthForm from './components/AuthForm.jsx'
import FoodHistory from './components/FoodHistory.jsx'
import FOOD_DATABASE from './data/foods.js'
import './App.css'

// Metric forms aligned with backend schema
const METRIC_FORMS = [
  { value: 'g', label: 'Gramm (g)' },
  { value: 'ml', label: 'Milliliter (ml)' },
  { value: 'Stück', label: 'Stück' },
  { value: 'EL', label: 'Esslöffel (EL)' },
]

// BE/KHE calculation constants
const CARBS_PER_BE = 12
const CARBS_PER_KHE = 10

const CUSTOM_FOODS_KEY = 'bekhe_custom_foods'

function loadCustomFoods() {
  try {
    return JSON.parse(localStorage.getItem(CUSTOM_FOODS_KEY)) || []
  } catch {
    return []
  }
}

function App() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())
  const [demoMode, setDemoMode] = useState(window.location.pathname === '/demo')
  const [food, setFood] = useState('')
  const [quantity, setQuantity] = useState('')
  const [metricForm, setMetricForm] = useState('g')
  const [carbsPer100g, setCarbsPer100g] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [result, setResult] = useState(null)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [customFoods, setCustomFoods] = useState(loadCustomFoods)

  // Combined database: built-in + custom foods
  const allFoods = useMemo(() => {
    const builtIn = FOOD_DATABASE.map((f) => ({ ...f, custom: false }))
    const custom = customFoods.map((f) => ({ ...f, custom: true }))
    return [...custom, ...builtIn]
  }, [customFoods])

  // Check if current food name is already in any database
  const isKnownFood = useMemo(() => {
    if (!food.trim()) return false
    return allFoods.some((f) => f.name.toLowerCase() === food.trim().toLowerCase())
  }, [food, allFoods])

  // Check token on mount
  useEffect(() => {
    setLoggedIn(isLoggedIn())
  }, [])

  // Filter food suggestions based on input
  const suggestions = useMemo(() => {
    if (!food.trim() || food.length < 2) return []
    const lower = food.toLowerCase()
    return allFoods.filter((f) =>
      f.name.toLowerCase().includes(lower)
    ).slice(0, 5)
  }, [food, allFoods])

  const handleSaveCustomFood = () => {
    const name = food.trim()
    const carbs = parseFloat(carbsPer100g)
    if (!name || isNaN(carbs) || carbs < 0) return

    const updated = [
      { name, carbsPer100g: carbs },
      ...customFoods.filter((f) => f.name.toLowerCase() !== name.toLowerCase()),
    ]
    localStorage.setItem(CUSTOM_FOODS_KEY, JSON.stringify(updated))
    setCustomFoods(updated)
    setSuccess(`"${name}" wurde zur Lebensmittel-Liste hinzugefügt!`)
  }

  const handleDeleteCustomFood = (name) => {
    const updated = customFoods.filter((f) => f.name.toLowerCase() !== name.toLowerCase())
    localStorage.setItem(CUSTOM_FOODS_KEY, JSON.stringify(updated))
    setCustomFoods(updated)
  }

  // Auto-fill carbs when a suggestion is selected or exact match found
  const handleFoodChange = (value) => {
    setFood(value)
    setResult(null)

    const match = allFoods.find(
      (f) => f.name.toLowerCase() === value.toLowerCase()
    )
    if (match) {
      setCarbsPer100g(String(match.carbsPer100g))
      setShowSuggestions(false)
    } else {
      setShowSuggestions(true)
    }
  }

  const handleSuggestionClick = (item) => {
    setFood(item.name)
    setCarbsPer100g(String(item.carbsPer100g))
    setShowSuggestions(false)
  }

  // Calculate BE/KHE from quantity and carbs per 100g
  const calculateBEKHE = (qty, carbs) => {
    const qtyNum = parseFloat(qty)
    const carbsNum = parseFloat(carbs)

    if (!qtyNum || !carbsNum || qtyNum <= 0 || carbsNum < 0) return null

    const totalCarbs = (qtyNum * carbsNum) / 100
    const be = totalCarbs / CARBS_PER_BE
    const khe = totalCarbs / CARBS_PER_KHE

    return {
      totalCarbs: Math.round(totalCarbs * 10) / 10,
      be: Math.round(be * 10) / 10,
      khe: Math.round(khe * 10) / 10,
    }
  }

  const handleCalculate = (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!food.trim() || !quantity) {
      setError('Bitte Lebensmittel und Menge eingeben.')
      return
    }

    if (!carbsPer100g) {
      setError('Bitte Kohlenhydrate pro 100g eingeben.')
      return
    }

    const calc = calculateBEKHE(quantity, carbsPer100g)
    if (!calc) {
      setError('Ungültige Werte für die Berechnung.')
      return
    }

    setResult({ food, quantity, metricForm, ...calc })
  }

  const handleSave = async () => {
    if (!result) return
    setLoading(true)
    setError('')

    try {
      await createFood(food, quantity, metricForm)
      setSuccess(`"${food}" wurde gespeichert!`)
      setFood('')
      setQuantity('')
      setMetricForm('g')
      setCarbsPer100g('')
      setResult(null)
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    setLoggedIn(false)
    setDemoMode(false)
    setResult(null)
  }

  // Not logged in and not demo → show auth form
  if (!loggedIn && !demoMode) {
    return (
      <div className="app">
        <header className="header">
          <h1>BE/<span>KHE</span> Rechner</h1>
          <p>Broteinheiten & Kohlenhydrateinheiten berechnen</p>
        </header>

        <AuthForm onLogin={() => setLoggedIn(true)} />

        <footer className="footer">
          <p>1 BE = 12g Kohlenhydrate · 1 KHE = 10g Kohlenhydrate</p>
        </footer>
      </div>
    )
  }

  // Logged in → show calculator + result + history
  return (
    <div className="app">
      <header className="header">
        <div className="header-row">
          <h1>BE/<span>KHE</span> Rechner</h1>
          <button type="button" className="btn-logout" onClick={handleLogout}>
            {demoMode ? 'Demo beenden' : 'Abmelden'}
          </button>
        </div>
        <p>Broteinheiten & Kohlenhydrateinheiten berechnen</p>
      </header>

      <main className="calculator-card">
        <h2>Lebensmittel berechnen</h2>

        {error && <div className="message message-error">{error}</div>}
        {success && <div className="message message-success">{success}</div>}

        <form onSubmit={handleCalculate}>
          <div className="form-group food-input-wrapper">
            <label htmlFor="food">Lebensmittel</label>
            <input
              id="food"
              type="text"
              placeholder="z.B. Reis, Nudeln, Haferflocken..."
              value={food}
              onChange={(e) => handleFoodChange(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              autoComplete="off"
            />
            {showSuggestions && suggestions.length > 0 && (
              <ul className="suggestions-list">
                {suggestions.map((item) => (
                  <li
                    key={item.name}
                    className="suggestion-item"
                    onMouseDown={() => handleSuggestionClick(item)}
                  >
                    <span className="suggestion-name">
                      {item.name}
                      {item.custom && <span className="custom-badge">Eigenes</span>}
                    </span>
                    <span className="suggestion-carbs">
                      {item.carbsPer100g}g KH/100g
                      {item.custom && (
                        <button
                          type="button"
                          className="btn-delete-suggestion"
                          onMouseDown={(e) => {
                            e.stopPropagation()
                            handleDeleteCustomFood(item.name)
                          }}
                          title="Entfernen"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="carbs">Kohlenhydrate pro 100g</label>
            <div className="carbs-input-row">
              <input
                id="carbs"
                type="number"
                placeholder="z.B. 28.2"
                min="0"
                step="any"
                value={carbsPer100g}
                onChange={(e) => {
                  setCarbsPer100g(e.target.value)
                  setResult(null)
                }}
              />
              <span className="carbs-unit">g</span>
              {food.trim() && carbsPer100g && !isKnownFood && (
                <button
                  type="button"
                  className="btn-remember"
                  onClick={handleSaveCustomFood}
                  title="Lebensmittel merken"
                >
                  + Merken
                </button>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Menge</label>
            <div className="quantity-row">
              <div className="quantity-input">
                <input
                  type="number"
                  placeholder="0"
                  min="0"
                  step="any"
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value)
                    setResult(null)
                  }}
                />
              </div>
              <div className="unit-select">
                <select
                  value={metricForm}
                  onChange={(e) => setMetricForm(e.target.value)}
                >
                  {METRIC_FORMS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button type="submit" className="btn-calculate">
            Berechnen
          </button>
        </form>

        {/* BE/KHE result display */}
        {result && (
          <div className="result-card">
            <h3>Ergebnis für {result.quantity}{result.metricForm} {result.food}</h3>
            <div className="result-grid">
              <div className="result-item">
                <span className="result-value">{result.totalCarbs}g</span>
                <span className="result-label">Kohlenhydrate</span>
              </div>
              <div className="result-item result-be">
                <span className="result-value">{result.be}</span>
                <span className="result-label">BE</span>
              </div>
              <div className="result-item result-khe">
                <span className="result-value">{result.khe}</span>
                <span className="result-label">KHE</span>
              </div>
            </div>
            {!demoMode && (
              <button
                type="button"
                className="btn-save"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? 'Speichern...' : 'Eintrag speichern'}
              </button>
            )}
          </div>
        )}
      </main>

      {!demoMode && <FoodHistory key={refreshKey} />}

      <footer className="footer">
        <p>1 BE = 12g Kohlenhydrate · 1 KHE = 10g Kohlenhydrate</p>
      </footer>
    </div>
  )
}

export default App
