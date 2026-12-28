import { useMemo } from 'react'
import PerformanceCharts from './PerformanceCharts'
import FilterBar from './FilterBar.jsx'
import KpiCards from './KpiCards.jsx'
import {
  aggregate,
  filterByPlayer,
  filterBySeason,
  leaderboard,
  sortByDate,
} from '../utils/stats.js'

export default function Dashboard({
  games,
  players,
  seasons,
  season,
  playerId,
  onSeasonChange,
  onPlayerChange,
}) {
  const scoped = useMemo(
    () => filterByPlayer(filterBySeason(games, season), playerId),
    [games, season, playerId],
  )

  const agg = useMemo(() => aggregate(scoped), [scoped])
  const board = useMemo(
    () => leaderboard(filterBySeason(games, season)),
    [games, season],
  )
  const ordered = useMemo(() => sortByDate(scoped), [scoped])
  const recent = ordered.slice(-6).reverse()

  return (
    <>
      <FilterBar
        seasons={seasons}
        season={season}
        onSeasonChange={onSeasonChange}
        players={players}
        playerId={playerId}
        onPlayerChange={onPlayerChange}
      />

      {ordered.length ? (
        <>
          <KpiCards agg={agg} />
          <PerformanceCharts games={ordered} agg={agg} />
        </>
      ) : (
        <p>No games match these filters.</p>
      )}
      <div className="two-col">
        <section className="card">
          <h3>Top Scorers {season !== 'all' ? `· ${season}` : ''}</h3>
          <p className="card-sub">Ranked by points per game</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Player</th>
                  <th>GP</th>
                  <th>PPG</th>
                  <th>RPG</th>
                  <th>APG</th>
                  <th>FG%</th>
                </tr>
              </thead>
              <tbody>
                {board.map((row, i) => (
                  <tr key={row.playerId}>
                    <td>
                      <span className={`rank${i === 0 ? ' gold' : ''}`}>
                        {i + 1}
                      </span>
                    </td>
                    <td>{row.playerName}</td>
                    <td>{row.games}</td>
                    <td style={{ fontWeight: 800 }}>{row.ppg.toFixed(1)}</td>
                    <td>{row.rpg.toFixed(1)}</td>
                    <td>{row.apg.toFixed(1)}</td>
                    <td>
                      {row.fga ? (row.fgPct * 100).toFixed(1) + '%' : '—'}
                    </td>
                  </tr>
                ))}
                {!board.length && (
                  <tr>
                    <td colSpan={7} className="empty">
                      No data
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h3>Recent Games</h3>
          <p className="card-sub">Latest performances</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Player</th>
                  <th>Opp</th>
                  <th>PTS</th>
                  <th>REB</th>
                  <th>AST</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((g) => (
                  <tr key={g.id ?? `${g.playerId}-${g.date}`}>
                    <td>{g.date}</td>
                    <td>{g.playerName}</td>
                    <td className="pos">{g.opponent}</td>
                    <td style={{ fontWeight: 800 }}>{g.points}</td>
                    <td>{Number(g.oreb || 0) + Number(g.dreb || 0)}</td>
                    <td>{g.assists}</td>
                  </tr>
                ))}
                {!recent.length && (
                  <tr>
                    <td colSpan={6} className="empty">
                      No games
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}
