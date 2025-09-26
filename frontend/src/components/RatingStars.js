import React from 'react'

export default function RatingStars({ value = 0, max = 5, onSelect }) {
  const stars = []
  for (let i = 1; i <= max; i++) {
    const filled = i <= value
    stars.push(
      <i
        key={i}
        className={filled ? 'pi pi-star-fill' : 'pi pi-star'}
        style={{ color: filled ? 'var(--primary-color)' : '#c5c5c5', cursor: onSelect ? 'pointer' : 'default', fontSize: 18, marginRight: 4 }}
        onClick={onSelect ? (e) => { e.stopPropagation(); onSelect(i) } : undefined}
        role={onSelect ? 'button' : undefined}
        aria-label={onSelect ? `Select ${i} star${i > 1 ? 's' : ''}` : undefined}
      />
    )
  }
  return <div className="flex align-items-center rating-interactive" onClick={(e) => e.stopPropagation()}>{stars}</div>
}


