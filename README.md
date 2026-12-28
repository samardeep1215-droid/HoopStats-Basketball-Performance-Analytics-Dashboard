# HoopStats

Track your own basketball games in a browser. Start with an empty log and enter a box score after a game, or have a teammate mark makes and misses from the sideline.

![HoopStats on desktop](docs/overview.webp)

## On the court

1. Choose **Log game** and enter your name, opponent, date and season. Use a distinct name for each player.
2. Choose **Track on court**. Select **Make** or **Miss**, then tap where you shot from. **Undo** removes the last attempt. The court uses a pro-style three-point arc with shorter corners.
3. Enter free throws and other stats, then **Save game** before leaving the form. Open **Game log** to correct an entry.

For manual entry, include threes in field goals. Points equal twice field goals made, plus made threes and made free throws. If you only know the score, leave shooting blank and enter points. Other blank counting stats count as zero, so incomplete box scores can affect averages and Game Score.

## Reviewing results

- Overview shows scoring, rebounds, assists and shooting. Each log entry represents one player in one game. All-player averages pool player entries.
- Shot chart shows only attempts marked on the court. Use season and player filters to isolate a set of games.
- Trends groups entries by season. Compare uses two players’ averages and a radar scaled to the higher value for each metric.
- True shooting uses points from entries with shooting attempts divided by twice the sum of field goal attempts and 0.44 times free throw attempts.

## Storage and backups

Records stay in local storage on this browser and site. Anyone using the same browser profile can view them. Clearing site data removes them. Use **Download backup** before clearing storage or switching devices. **Restore backup** replaces the current log after confirmation. There is no account, server sync or external stats feed.

The previous version’s manually saved records are read on first use. Bundled sample entries had no IDs and are excluded. Correct any inconsistent legacy shooting totals before transferring a backup.

## Development

Use Node.js 22 and npm.

```sh
npm ci
npm run dev
node --test
npm run build
npm run preview
```

Deploy the generated `dist` directory at the site root. Built with React and Vite. [Bklit UI](https://bklit.com/) powers the recent-game bars and shooting rings. Season trends and head-to-head comparisons use Recharts. Anton is served locally through Fontsource. The hero image was generated for HoopStats.
