export interface MatchStats {
  goals: number;
  assists: number;
  rating: number; // 0–10
  minutesPlayed: number;
  cleanSheet: boolean;
  yellowCards: number;
  redCards: number;
}

export function calcPerformanceScore(stats: MatchStats): number {
  let score = 0;
  score += stats.goals * 30;
  score += stats.assists * 20;
  score += stats.rating * 5;
  score += stats.cleanSheet ? 15 : 0;
  score -= stats.yellowCards * 10;
  score -= stats.redCards * 30;
  // Normalize against a "neutral" game (rating 6.5, 90 min, no cards)
  score -= 6.5 * 5;
  return score;
}

// Returns the price delta multiplier after a match (e.g. 1.12 = +12%)
export function calcPerformanceDelta(stats: MatchStats): number {
  const score = calcPerformanceScore(stats);
  // Clamp between -15% and +20%
  const pct = Math.max(-0.15, Math.min(0.2, score / 100));
  return 1 + pct;
}

// Returns the new price after a buy trade
export function calcBuyPrice(
  currentPrice: number,
  sharesBought: number,
  totalShares: number
): number {
  const liquidity = Math.max(1, Math.sqrt(totalShares));
  const impact = 0.001 * (sharesBought / liquidity);
  return currentPrice * (1 + impact);
}

// Returns the new price after a sell trade
export function calcSellPrice(
  currentPrice: number,
  sharesSold: number,
  totalShares: number
): number {
  const liquidity = Math.max(1, Math.sqrt(totalShares));
  const impact = 0.001 * (sharesSold / liquidity);
  return currentPrice * (1 - impact);
}

export const PRICE_FLOOR = 10;

export function clampPrice(price: number): number {
  return Math.max(PRICE_FLOOR, Math.round(price * 100) / 100);
}
