const pages = {
  home: 'Overview',
  games: 'Game log',
  shots: 'Shot chart',
  trends: 'Trends',
  compare: 'Compare',
}
export default function Header({ tab, go }) {
  return (
    <header>
      <div className="wrap top">
        <button className="logo" onClick={() => go('home')}>
          <img src="/ball.svg" alt="" />
          HoopStats
        </button>
        <nav>
          {Object.entries(pages).map(([id, name]) => (
            <button
              key={id}
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => go(id)}
            >
              {name}
            </button>
          ))}
        </nav>
        <button className="action" onClick={() => go('log')}>
          <span>+</span> Log game
        </button>
      </div>
    </header>
  )
}
