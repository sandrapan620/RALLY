/**
 * Station forecast (demo model, pure): how many people each TEAM will really get.
 *
 * Fairness rule: this predicts teams, never people. No individual score is
 * computed, shown or used for assignment. It only tells the manager how many
 * core posts each station can count on.
 *
 * Model: Beta-Binomial per team. Before any data, assume the "sign-up = show-up"
 * planning default (85%). After each week, add the team's real check-ins:
 *   rate = (α0 + shows) / (α0 + β0 + signups)
 * More weeks of check-ins → a tighter, more accurate forecast.
 */

export type TeamHistory = {
  teamId: string;
  signedUp: number;
  /** Check-ins per past week, oldest first. */
  showsByWeek: number[];
};

export type TeamForecast = {
  teamId: string;
  signedUp: number;
  expected: number;
  low: number;
  high: number;
};

export type WeekAccuracy = { week: number; predicted: number; actual: number };

/** Planning default before any data: most people who sign up show up. */
const PRIOR_RATE = 0.85;
/** How many "virtual sign-ups" the default is worth. */
const PRIOR_WEIGHT = 10;
/** 80% interval. */
const Z = 1.28;

function rateAfter(history: TeamHistory, weeksSeen: number): number {
  const alpha0 = PRIOR_RATE * PRIOR_WEIGHT;
  const beta0 = PRIOR_WEIGHT - alpha0;
  const seen = history.showsByWeek.slice(0, weeksSeen);
  const shows = seen.reduce((sum, n) => sum + n, 0);
  const noShows = seen.length * history.signedUp - shows;
  return (alpha0 + shows) / (alpha0 + beta0 + shows + noShows);
}

/** Forecast for the next week, using every week of history so far. */
export function stationForecast(teams: TeamHistory[], weeksSeen: number): TeamForecast[] {
  return teams.map((team) => {
    const p = rateAfter(team, weeksSeen);
    const expected = team.signedUp * p;
    const spread = Z * Math.sqrt(team.signedUp * p * (1 - p));
    return {
      teamId: team.teamId,
      signedUp: team.signedUp,
      expected: Math.round(expected),
      low: Math.max(0, Math.floor(expected - spread)),
      high: Math.min(team.signedUp, Math.ceil(expected + spread)),
    };
  });
}

/** Replays each week: what we would have predicted with only the weeks before it. */
export function forecastAccuracy(teams: TeamHistory[]): WeekAccuracy[] {
  const weeks = Math.max(...teams.map((t) => t.showsByWeek.length));
  return Array.from({ length: weeks }, (_, w) => ({
    week: w + 1,
    predicted: Math.round(teams.reduce((sum, t) => sum + t.signedUp * rateAfter(t, w), 0)),
    actual: teams.reduce((sum, t) => sum + (t.showsByWeek[w] ?? 0), 0),
  }));
}
