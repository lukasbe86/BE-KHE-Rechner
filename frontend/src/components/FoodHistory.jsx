import { useState, useEffect } from 'react'
import { getMyFoods, deleteFood } from '../services/api.js'

function FoodHistory() {
  const [foods, setFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchFoods = async () => {
    try {
      setLoading(true)
      const data = await getMyFoods()
      setFoods(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFoods()
  }, [])

  const handleDelete = async (id) => {
    try {
      await deleteFood(id)
      setFoods((prev) => prev.filter((f) => f.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  // Format date to German locale
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return <div className="history-card"><p className="history-empty">Laden...</p></div>
  }

  return (
    <div className="history-card">
      <div className="history-header">
        <h2>Meine Einträge</h2>
        <button type="button" className="btn-refresh" onClick={fetchFoods} title="Aktualisieren">
          ↻
        </button>
      </div>

      {error && <div className="message message-error">{error}</div>}

      {foods.length === 0 ? (
        <p className="history-empty">Noch keine Einträge vorhanden.</p>
      ) : (
        <ul className="food-list">
          {foods.map((food) => (
            <li key={food.id} className="food-item">
              <div className="food-info">
                <span className="food-name">{food.food}</span>
                <span className="food-meta">
                  {food.quantity} {food.metric_form} · {formatDate(food.created_at)}
                </span>
              </div>
              <button
                type="button"
                className="btn-delete"
                onClick={() => handleDelete(food.id)}
                title="Löschen"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default FoodHistory
