import { useState } from 'react'
import {
  Bar,
  BarChart,
  BarXAxis,
  ChartTooltip,
  RingChart,
  Ring,
} from '@bklit/ui'
import '@bklit/ui/styles.css'
import { formatPct, totalRebounds } from '../utils/stats'

const metrics = { Points: '#ff692c', Rebounds: '#ffc563', Assists: '#59d9c7' }

function RecentForm({ games }) {
  const [metric, select] = useState('Points')
  const data = games.slice(-8).map((game, i) => ({
    name: 'G' + (Math.max(0, games.length - 8) + i + 1),
    Points: game.points,
    Rebounds: totalRebounds(game),
    Assists: game.assists,
    opponent: game.opponent,
    player: game.playerName,
    date: game.date,
  }))
  return (
    <section className="card">
      <h3>Recent form</h3>
      <p className="card-sub">
        Last {data.length} player {data.length === 1 ? 'entry' : 'entries'} ·
        oldest first
      </p>
      <div className="metric-tabs">
        {Object.keys(metrics).map((key) => (
          <button
            key={key}
            aria-pressed={key === metric}
            style={{ '--series': metrics[key] }}
            onClick={() => select(key)}
          >
            {key}
          </button>
        ))}
      </div>
      {data.some((row) => row[metric]) ? (
        <BarChart
          key={metric}
          data={data}
          xDataKey="name"
          aspectRatio="2 / 1"
          margin={{ left: 4, right: 4, top: 26, bottom: 30 }}
          barGap={0.35}
        >
          <Bar
            dataKey={metric}
            fill={metrics[metric]}
            showValue
            valueLabelPosition="top"
            valueLabelColor="#111"
          />
          <BarXAxis showAllLabels />
          <ChartTooltip
            showDatePill={false}
            rows={(row) => [
              { label: row.player + ' vs ' + row.opponent, value: row.date },
              { label: metric, value: row[metric], color: metrics[metric] },
            ]}
          />
        </BarChart>
      ) : (
        <p>No {metric.toLowerCase()} recorded in these games.</p>
      )}
    </section>
  )
}

function Shooting({ agg }) {
  const [hover, setHover] = useState(null)
  const rows = [
    {
      label: 'Field goals',
      value: agg.fgm,
      maxValue: agg.fga,
      color: metrics.Points,
    },
    {
      label: 'Three-pointers',
      value: agg.fg3m,
      maxValue: agg.fg3a,
      color: metrics.Rebounds,
    },
    {
      label: 'Free throws',
      value: agg.ftm,
      maxValue: agg.fta,
      color: metrics.Assists,
    },
  ]
  const data = rows.filter((row) => row.maxValue > 0)
  const active = data[hover] || data[0]
  return (
    <section className="card">
      <h3>Shooting accuracy</h3>
      <p className="card-sub">Makes / attempts · all filtered entries</p>
      {data.length ? (
        <div className="shooting">
          <div className="ring-stack">
            <RingChart
              hoveredIndex={hover}
              onHoverChange={setHover}
              data={data}
              size={210}
              strokeWidth={13}
              ringGap={5}
              baseInnerRadius={56}
            >
              {data.map((row, i) => (
                <Ring key={row.label} index={i} />
              ))}
            </RingChart>
            <div className="ring-label">
              <strong>{formatPct(active.value / active.maxValue)}</strong>
              {active.label}
            </div>
          </div>
          <div className="splits">
            {rows.map((row) => (
              <div key={row.label}>
                <i style={{ background: row.color }} />
                {row.label}
                <b>
                  {row.maxValue ? formatPct(row.value / row.maxValue) : '—'}
                </b>
                <small>
                  {row.value} / {row.maxValue}
                </small>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p>Enter shot attempts in the game log to see shooting accuracy.</p>
      )}
    </section>
  )
}
export default function PerformanceCharts({ games, agg }) {
  return (
    <div className="two-col performance" data-theme="dark">
      <RecentForm games={games} />
      <Shooting agg={agg} />
    </div>
  )
}
