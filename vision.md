Idea: The stock market for football twitter.

Explanation:
- soccer players have a "transfer value" for how much a player's transfer to their club is worth.
- websites like transfermarkt document it but its updated a couple times a year. 
- It is affected by a player's statistics, age, nationality, etc.
- Football twitter includes millions of football fans around the world. An online slang has evolved where fans say "buying stocks in <some footballer name>" or "investing in <footballer name>" to mean they are supporting this footballer early. It is completely fictional stock they are talking about.
- what if they could actually buy & sell these fictional stocks? and the virality of football twitter drives growth?

MVP Goal: "A football fan can buy a player, see the price go up, and flex a screenshot on Twitter."

---

## Tech Stack
- **Frontend/Backend:** Next.js 14 (App Router) + TypeScript
- **Database & Auth:** Supabase (Postgres + Row-Level Security + Realtime)
- **Auth Provider:** Twitter/X OAuth via Supabase Auth
- **Player Data:** API-Football (RapidAPI) — Premier League only for MVP
- **Payments:** Stripe (coin purchases)
- **Deployment:** Vercel

---

## Database Schema

### `players`
| column | type | notes |
|---|---|---|
| id | uuid | PK |
| api_football_id | int | external ID |
| name | text | |
| team | text | |
| position | text | |
| nationality | text | |
| photo_url | text | |
| current_price | numeric | current stock price in coins |
| base_price | numeric | performance-adjusted baseline |
| total_shares | int | total shares in circulation |
| price_updated_at | timestamptz | |

### `users`
| column | type | notes |
|---|---|---|
| id | uuid | PK, links to auth.users |
| twitter_handle | text | |
| coin_balance | numeric | starts at 10,000 |
| created_at | timestamptz | |

### `holdings`
| column | type | notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK → users |
| player_id | uuid | FK → players |
| shares | int | |

### `transactions`
| column | type | notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | |
| player_id | uuid | |
| type | enum | 'buy' \| 'sell' |
| shares | int | |
| price_per_share | numeric | price at time of trade |
| created_at | timestamptz | |

### `price_history`
| column | type | notes |
|---|---|---|
| id | uuid | PK |
| player_id | uuid | |
| price | numeric | |
| recorded_at | timestamptz | |

### `coin_purchases`
| column | type | notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | |
| stripe_session_id | text | |
| coins_added | numeric | |
| amount_usd | numeric | |
| created_at | timestamptz | |

---

## Pricing Model (Hybrid)

### After a match (performance-based):
1. Fetch player match stats from API-Football: goals, assists, rating, minutes played, clean sheet, yellow/red cards
2. Compute a performance score (goals×30 + assists×20 + rating×5 - yellow×10 - red×30)
3. Apply % delta to `base_price`: good game → +5–20%, bad game → -5–15%

### On every trade (supply/demand):
- Buy:  `new_price = current_price * (1 + 0.001 * shares_bought / sqrt(total_shares))`
- Sell: `new_price = current_price * (1 - 0.001 * shares_sold / sqrt(total_shares))`
- Large orders move price more, but dampened by high-liquidity (popular) players

---

## Pages & Features

### Public
- `/` — Landing page: hero, how-it-works, top movers preview, CTA to sign in
- `/market` — Full player listing: search, filter by position/team, sort by price/24h change

### Authenticated
- `/player/[id]` — Player detail: price chart, stats, buy/sell panel
- `/portfolio` — User's holdings: total value, each position, P&L
- `/coins` — Coin balance + Stripe checkout to buy more coins

### API Routes
- `POST /api/trade` — execute buy or sell (atomic: holdings + coins + price + transaction log)
- `POST /api/webhooks/stripe` — handle successful payment, credit coins
- `POST /api/cron/update-prices` — Vercel cron, runs after matches via API-Football
- `GET /api/og/portfolio` — OG image for Twitter share cards (`@vercel/og`)

---

## Coin Tiers (Stripe)
- 5,000 coins — $0.99
- 15,000 coins — $2.99
- 50,000 coins — $7.99

Users start with 10,000 coins on signup (free).

---

## Twitter Sharing
- "Share to Twitter" on trade confirmation and portfolio page
- Pre-filled tweet with dynamic OG card showing trade or portfolio snapshot
- OG image generated server-side via `@vercel/og` edge function

---

## Implementation Phases
1. **Scaffold & Auth** — Next.js + Supabase setup, Twitter OAuth, user creation trigger
2. **Player Seed** — API-Football fetch script, seed ~550 PL players, `/market` page
3. **Trading Core** — Player page + price chart, buy/sell form, `/api/trade`, `/portfolio`
4. **Price Engine** — Vercel cron + API-Football stats → hybrid price update
5. **Virality & Payments** — Stripe flow, OG share cards, "Share to Twitter" buttons

---

## Open Questions
- How to handle players who don't appear in a match (injured, benched)? → no price change that gameweek
- Price floor? Players shouldn't drop to 0 → minimum base_price of 10 coins
- Anti-manipulation: rate-limit trades per player per user per window?
