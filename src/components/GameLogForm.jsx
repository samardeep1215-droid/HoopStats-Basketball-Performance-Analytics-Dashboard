import { useEffect, useState } from 'react'
import { useStats } from '../context/StatsProvider'
import { newId, today, stats, split, validate } from '../utils/games'
import Court from './Court'

export default function GameLogForm({
  players,
  playerId,
  seasons,
  initial,
  track,
  onDirty,
  onCancel,
  onDone,
}) {
  const { saveGame } = useStats()
  const [form, update] = useState(
    () =>
      initial || {
        playerId: playerId === 'all' ? players.at(-1)?.id || '' : playerId,
        playerName: '',
        date: today(),
        season: seasons.at(-1) || today().slice(0, 4),
        opponent: '',
      },
  )
  function set(value) {
    onDirty()
    update(value)
  }
  useEffect(() => {
    function preventLoss(e) {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', preventLoss)
    return () => window.removeEventListener('beforeunload', preventLoss)
  }, [])
  const [mapping, toggle] = useState(track || !!initial?.shots?.length)
  const [error, warn] = useState('')
  const fields = mapping
    ? split(form.shots || [])
    : Object.fromEntries(
        ['fgm', 'fga', 'fg3m', 'fg3a'].map((k) => [k, Number(form[k] || 0)]),
      )
  const auto = !!(
    fields.fga ||
    fields.fgm ||
    Number(form.fta) ||
    Number(form.ftm) ||
    mapping
  )
  const points = auto
    ? 2 * fields.fgm + fields.fg3m + Number(form.ftm || 0)
    : form.points
  function bind(k) {
    return {
      id: 'f-' + k,
      value: form[k] ?? '',
      onChange: (e) =>
        set({
          ...form,
          ...(k === 'playerId' ? { playerName: '' } : {}),
          [k]: e.target.value,
        }),
    }
  }
  function switchMode() {
    if (
      mapping &&
      form.shots?.length &&
      !confirm('Keep the totals and remove shot locations?')
    )
      return
    if (
      !mapping &&
      Object.values(fields).some(Boolean) &&
      !confirm('Replace your field goals with shots from the court?')
    )
      return
    set({
      ...form,
      ...(mapping ? fields : split([])),
      shots: [],
      points: mapping ? points : '',
    })
    toggle(!mapping)
  }
  function submit(e) {
    e.preventDefault()
    const name = form.playerName.trim()
    const player = form.playerId
      ? players.find((p) => p.id === form.playerId)
      : players.find((p) => p.name.toLowerCase() === name.toLowerCase())
    const g = {
      ...form,
      id: initial?.id || newId(),
      playerId: player?.id || newId(),
      playerName: player?.name || name,
      season: form.season.trim(),
      opponent: form.opponent.trim(),
      ...fields,
      points,
    }
    for (const key of Object.keys(stats)) g[key] = Number(g[key] || 0)
    const message = validate(g)
    if (message) return warn(message)
    if (saveGame(g)) onDone()
  }
  return (
    <form className="card logger" onSubmit={submit}>
      <h3>{initial ? 'Edit game' : 'Log game'}</h3>
      <div className="form-grid">
        {players.length > 0 && (
          <label>
            Player
            <select {...bind('playerId')}>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
              <option value="">+ New player</option>
            </select>
          </label>
        )}
        {!form.playerId && (
          <label>
            Player name
            <input
              type="text"
              required
              placeholder="Your name"
              maxLength={60}
              {...bind('playerName')}
            />
          </label>
        )}
        <label>
          Opponent
          <input
            type="text"
            required
            placeholder="Team or pickup group"
            maxLength={80}
            {...bind('opponent')}
          />
        </label>
        <label>
          Date
          <input type="date" required max={today()} {...bind('date')} />
        </label>
        <label>
          Season
          <input type="text" required maxLength={32} {...bind('season')} />
        </label>
      </div>
      <div className="options">
        <h3>Shooting</h3>
        <button type="button" className="btn" onClick={switchMode}>
          {mapping ? 'Enter totals instead' : 'Track on court'}
        </button>
      </div>
      <p>
        {mapping
          ? 'Choose make or miss, then tap the court for each field goal. Enter free throws below.'
          : 'FG includes three-pointers. Enter shooting totals to calculate points, or leave shooting blank and enter points directly.'}
      </p>
      {mapping && (
        <Court
          shots={form.shots || []}
          onChange={(shots) => set({ ...form, shots })}
        />
      )}
      <div className="form-grid">
        {[
          'fgm',
          'fga',
          'fg3m',
          'fg3a',
          'ftm',
          'fta',
          'points',
          'minutes',
          'oreb',
          'dreb',
          'assists',
          'steals',
          'blocks',
          'turnovers',
          'fouls',
        ].map((k) => {
          const locked = k === 'points' ? auto : mapping && k in fields
          return (
            <label key={k}>
              {stats[k]}
              <input
                type="number"
                min="0"
                inputMode="numeric"
                placeholder="0"
                {...bind(k)}
                readOnly={locked}
                required={k === 'points' && !auto}
                value={
                  (locked ? (k === 'points' ? points : fields[k]) : form[k]) ??
                  ''
                }
              />
            </label>
          )
        })}
      </div>
      <p>Blank stats count as zero.</p>
      {error && <p role="alert">{error}</p>}
      <div className="options">
        <button className="action">Save game · {points || 0} PTS</button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
