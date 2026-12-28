import { useState } from 'react'
import FilterBar from './FilterBar'
import { split } from '../utils/games'
import { filterByPlayer, filterBySeason } from '../utils/stats'

export default function Court({ shots, onChange }) {
  const [made, setMade] = useState(true)
  const { fgm, fga, fg3m, fg3a } = split(shots)
  function mark(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    onChange([
      ...shots,
      {
        made,
        x: (500 * (e.clientX - rect.left)) / rect.width,
        y: (350 * (e.clientY - rect.top)) / rect.height,
      },
    ])
  }
  return (
    <div className="court">
      {onChange && (
        <div className="options">
          {[true, false].map((hit) => (
            <button
              key={String(hit)}
              type="button"
              className="btn"
              aria-pressed={hit === made}
              onClick={() => setMade(hit)}
            >
              {hit ? '● Make' : '× Miss'}
            </button>
          ))}
          <button
            type="button"
            className="btn"
            disabled={!shots.length}
            onClick={() => onChange(shots.slice(0, -1))}
          >
            Undo
          </button>
        </div>
      )}
      <svg
        viewBox="0 0 500 350"
        aria-label="Basketball shot locations"
        onClick={onChange ? mark : undefined}
        style={{ cursor: onChange ? 'crosshair' : 'default' }}
      >
        <g fill="none" stroke="#c7ac87" strokeWidth="2">
          <path d="M1 1H499V349H1zM30 1V141.48A237.5 237.5 0 0 0 470 141.48V1" />
          <path fill="#ffffff0e" d="M170 1V190H330V1Z" />
          <path d="M190 190a60 60 0 0 0 120 0M220 40h60M210 52a40 40 0 0 0 80 0" />
          <path strokeDasharray="6 5" d="M190 190a60 60 0 0 1 120 0" />
          <circle cx="250" cy="52" r="9" stroke="#ff6622" strokeWidth="4" />
        </g>
        {shots.map(({ x, y, made }, i) =>
          made ? (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="6"
              fill="#60ecaa"
              stroke="#0c2418"
            />
          ) : (
            <path
              key={i}
              stroke="#ff764a"
              strokeWidth="4"
              d={`M${x - 6} ${y - 6}l12 12m-12 0l12 -12`}
            />
          ),
        )}
      </svg>
      <p>
        <b style={{ color: '#60ecaa' }}>●</b> Made ·{' '}
        <b style={{ color: '#ff764a' }}>×</b> Missed　 2PT {fgm - fg3m}/
        {fga - fg3a}　 3PT {fg3m}/{fg3a}
      </p>
    </div>
  )
}
export function ShotChart({ start, ...filters }) {
  const { games, playerId, season } = filters
  const shots = filterByPlayer(filterBySeason(games, season), playerId).flatMap(
    (g) => g.shots || [],
  )
  return (
    <>
      <FilterBar {...filters} />
      <section className="card">
        <h3>Shot chart</h3>
        <p>
          {shots.length
            ? shots.length + ' mapped field goal attempts'
            : 'No mapped shots for this selection. Box scores alone don’t include shot locations.'}
        </p>
        {shots.length > 0 && <Court shots={shots} />}
        <button className="action" onClick={start}>
          Track shots →
        </button>
      </section>
    </>
  )
}
