import { lazy, Suspense, useState } from 'react'
import '@fontsource/anton/latin-400.css'
import { StatsProvider, useStats } from './context/StatsProvider'
import Header from './components/Header'

import GameLogForm from './components/GameLogForm'
import GamesTable from './components/GamesTable'

import { ShotChart } from './components/Court'

const Dashboard = lazy(() => import('./components/Dashboard'))
const SeasonTrends = lazy(() => import('./components/SeasonTrends'))
const PlayerComparison = lazy(() => import('./components/PlayerComparison'))
function Hero({ go }) {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="eyebrow">Basketball performance tracker</div>
          <h1>
            Own your
            <br />
            <em>game.</em>
          </h1>
          <p>
            Log your games, map your shots, and see where you’re improving every
            time you hit the court.
          </p>
          <button className="action" onClick={() => go('log')}>
            Log your first game <span>→</span>
          </button>
        </div>
      </section>
      <div className="wrap shortcuts">
        {[
          [
            'log',
            'Game log',
            'Record a box score',
            'M7 6h26v30H7z M14 3h12v6H14z M13 16h14M13 22h14M13 28h9',
          ],
          [
            'track',
            'Shot chart',
            'Track makes and misses',
            'M2 5h36v30H2z M14 5v12h12V5M5 5v7a15 15 0 0 0 30 0V5M17 9h6M17 17a3 3 0 0 0 6 0',
          ],
          [
            'trends',
            'Season trends',
            'Follow your progress',
            'M4 34V23h6v11zM17 34V18h6v16zM30 34V12h6v22zM3 16l11-7 6 2 12-8',
          ],
        ].map(([id, title, sub, path]) => (
          <button key={id} onClick={() => go(id)}>
            <svg viewBox="0 0 40 40">
              <path d={path} />
            </svg>
            <div>
              {title}
              <small>{sub}</small>
            </div>
            <span aria-hidden="true">→</span>
          </button>
        ))}
      </div>
    </>
  )
}

function Shell() {
  const { games, players, error, backup, importGames } = useStats()
  const [tab, setTab] = useState('home')
  const [dirty, setDirty] = useState(false)
  const [editing, setEditing] = useState(null)
  const [season, setSeason] = useState('all')
  const [player, setPlayer] = useState('all')
  const seasons = [...new Set(games.map((g) => g.season))].sort()
  const playerId = players.some((p) => p.id === player) ? player : 'all'
  const filters = {
    players,
    games,
    seasons,
    season: seasons.includes(season) ? season : 'all',
    playerId,
    onSeasonChange: setSeason,
    onPlayerChange: setPlayer,
  }
  function go(page, game = null, saved = false) {
    if (dirty && !saved && !confirm('Discard this unsaved game?')) return
    setDirty(false)
    setEditing(game)
    setTab(page)
    window.scrollTo(0, 0)
  }
  function showGames() {
    setPlayer('all')
    setSeason('all')
    go('games', null, true)
  }
  const empty = tab === 'home' && !games.length
  return (
    <>
      <Header tab={tab} go={go} />
      {error && <p role="alert">{error}</p>}
      {empty ? (
        <Hero go={go} />
      ) : (
        <main className="wrap">
          {tab === 'log' || tab === 'track' ? (
            <GameLogForm
              key={editing?.id || tab}
              {...filters}
              initial={editing}
              track={tab === 'track'}
              onDirty={() => setDirty(true)}
              onCancel={() => go('games')}
              onDone={showGames}
            />
          ) : !games.length || (tab === 'compare' && players.length < 2) ? (
            <section className="card">
              <h3>
                {
                  {
                    games: 'Game log',
                    shots: 'Shot chart',
                    trends: 'Season trends',
                    compare: 'Player comparison',
                  }[tab]
                }
              </h3>
              <p>
                {
                  {
                    games: 'Record your first game to start your history.',
                    shots: 'Tap the court to record your shots during a game.',
                    trends:
                      'Log a game to start tracking your season averages.',
                    compare:
                      'Log games for two different players to compare their performances.',
                  }[tab]
                }
              </p>
              <button
                className="action"
                onClick={() => go(tab === 'shots' ? 'track' : 'log')}
              >
                {tab === 'shots' ? 'Track shots' : 'Log game'} →
              </button>
            </section>
          ) : (
            <>
              {tab === 'home' && (
                <>
                  <h2>Performance</h2>
                  <Dashboard {...filters} />
                </>
              )}
              {tab === 'games' && (
                <GamesTable {...filters} edit={(g) => go('log', g)} />
              )}
              {tab === 'shots' && (
                <ShotChart {...filters} start={() => go('track')} />
              )}
              {tab === 'trends' && <SeasonTrends {...filters} />}
              {tab === 'compare' && (
                <PlayerComparison games={games} players={players} />
              )}
            </>
          )}
        </main>
      )}
      <footer className="wrap">
        Saved in this browser only
        {games.length > 0 && <button onClick={backup}>Download backup</button>}
        {!dirty && (
          <label>
            Restore backup
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                const file = e.target.files[0]
                e.target.value = ''
                if (await importGames(file)) showGames()
              }}
            />
          </label>
        )}
      </footer>
    </>
  )
}
export default function App() {
  return (
    <StatsProvider>
      <Suspense fallback={<p>Loading stats…</p>}>
        <Shell />
      </Suspense>
    </StatsProvider>
  )
}
