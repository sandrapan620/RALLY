import { AppError } from '@/lib/errors';
import { forecastAccuracy, stationForecast, type WeekAccuracy } from '@/lib/model/forecast';
import { rebalance, type Move, type RebalanceResult, type Station, type Team } from '@/lib/model/rebalance';
import { manageApi, ME_ID } from './manage';
import { buildRoster, drivers, history, stations, teams, WEEKS_BEFORE_TODAY } from './rebalanceScenario';

/**
 * TEMPORARY (pitch demo): the adaptive rebalance flow, in memory.
 * Manager runs the rebalance and sends moves to leads → the lead approves new
 * teammates → the manager awards team points → the lead splits them.
 * Only lib/queries/reallocation.ts calls this. Resets on reload or reset().
 */

export type PlanStatus = 'draft' | 'sent' | 'approved';
export type MoveStatus = 'proposed' | 'waiting' | 'approved';
export type PlannedMove = Move & { status: MoveStatus; fromTeamName: string; toStationName: string; toLeadName: string };
export type StationForecastRow = {
  teamId: string;
  teamName: string;
  signedUp: number;
  low: number;
  high: number;
  actual: number;
  driver: 'earlyCall' | null;
};
export type Plan = Omit<RebalanceResult, 'moves' | 'deferred'> & {
  status: PlanStatus;
  moves: PlannedMove[];
  deferred: { stationName: string; teamName: string; posts: number }[];
  forecast: StationForecastRow[];
  accuracy: WeekAccuracy[];
};
export type TeamPerformance = {
  teamId: string;
  name: string;
  criticalCovered: number;
  criticalPosts: number;
  helpersIn: number;
  helpersOut: number;
  /** Suggested team award, for the team that absorbed the most. Null once awarded. */
  suggestedAward: number | null;
  awarded: number;
};
export type PoolSuggestion = { personId: string; name: string; why: 'movedToHelp' | 'finishedTasks' };
export type TeamPool = { teamId: string; teamName: string; pool: number; suggestions: PoolSuggestion[] };

/** The lead in the demo is Jordan, Gate crew. */
export const LEAD_TEAM_ID = 'b';
const POINTS_PER_PERSON = 10;

const DELAY_MS = 400;
const wait = () => new Promise((r) => setTimeout(r, DELAY_MS));

const roster = buildRoster();
const result = rebalance(stations, roster);
const teamOf = (id: string): Team => teams.find((t) => t.id === id) ?? teams[0];
const stationOf = (id: string): Station => stations.find((s) => s.id === id) ?? stations[0];

let status: PlanStatus = 'draft';
let pools: Record<string, number> = {};
let awarded: Record<string, number> = {};

function moveStatus(): MoveStatus {
  if (status === 'approved') return 'approved';
  return status === 'sent' ? 'waiting' : 'proposed';
}

function plannedMoves(): PlannedMove[] {
  return result.moves.map((m) => ({
    ...m,
    status: moveStatus(),
    fromTeamName: teamOf(m.fromTeamId).name,
    toStationName: stationOf(m.toStationId).name,
    toLeadName: teamOf(m.toTeamId).leadName,
  }));
}

/** Gate crew plus Maya and Ari, who finished their tasks: the people a lead would thank. */
function poolSuggestions(teamId: string): PoolSuggestion[] {
  const helpers = result.moves
    .filter((m) => m.toTeamId === teamId)
    .map((m): PoolSuggestion => ({ personId: m.volunteerId, name: m.name, why: 'movedToHelp' }));
  const finishers = roster
    .filter((v) => v.teamId === teamId && v.checkedIn && (v.id === ME_ID || v.id === 'ari'))
    .map((v): PoolSuggestion => ({ personId: v.id, name: v.name, why: 'finishedTasks' }));
  return [...helpers, ...finishers];
}

export const reallocationApi = {
  async getPlan(): Promise<Plan> {
    await wait();
    const today = stationForecast(history, WEEKS_BEFORE_TODAY);
    return {
      signedUp: result.signedUp,
      checkedIn: result.checkedIn,
      staticHours: result.staticHours,
      adaptiveHours: result.adaptiveHours,
      foresightHours: result.foresightHours,
      gapClosed: result.gapClosed,
      criticalPosts: result.criticalPosts,
      criticalFilledBefore: result.criticalFilledBefore,
      criticalFilledAfter: result.criticalFilledAfter,
      status,
      moves: plannedMoves(),
      deferred: result.deferred.map((d) => ({
        stationName: stationOf(d.stationId).name,
        teamName: teamOf(stationOf(d.stationId).teamId).name,
        posts: d.posts,
      })),
      forecast: today.map((f) => ({
        teamId: f.teamId,
        teamName: teamOf(f.teamId).name,
        signedUp: f.signedUp,
        low: f.low,
        high: f.high,
        actual: roster.filter((v) => v.teamId === f.teamId && v.checkedIn).length,
        driver: drivers[f.teamId] ?? null,
      })),
      accuracy: forecastAccuracy(history),
    };
  },

  async sendToLeads(): Promise<void> {
    await wait();
    if (status === 'draft') status = 'sent';
  },

  /** Lead approves the new teammates for their team. */
  async approveMoves(): Promise<void> {
    await wait();
    if (status !== 'sent') throw new AppError('REBALANCE_NOT_SENT');
    status = 'approved';
  },

  async getTeamPerformance(): Promise<TeamPerformance[]> {
    await wait();
    const moved = status === 'approved';
    const helpersIn = (id: string) => result.moves.filter((m) => m.toTeamId === id).length;
    const most = Math.max(...teams.map((t) => helpersIn(t.id)));
    return teams.map((t) => {
      const criticalPosts = stations
        .filter((s) => s.teamId === t.id && s.priority === 'critical')
        .reduce((sum, s) => sum + s.posts, 0);
      const present = roster.filter((v) => v.teamId === t.id && v.checkedIn).length;
      const covered = Math.min(criticalPosts, present + (moved ? helpersIn(t.id) : 0));
      const isTop = moved && helpersIn(t.id) === most && most > 0;
      return {
        teamId: t.id,
        name: t.name,
        criticalCovered: covered,
        criticalPosts,
        helpersIn: moved ? helpersIn(t.id) : 0,
        helpersOut: moved ? result.moves.filter((m) => m.fromTeamId === t.id).length : 0,
        suggestedAward: isTop && !awarded[t.id] ? poolSuggestions(t.id).length * POINTS_PER_PERSON : null,
        awarded: awarded[t.id] ?? 0,
      };
    });
  },

  async awardTeamPoints(teamId: string, amount: number, reason: string): Promise<void> {
    await wait();
    if (!reason.trim()) throw new AppError('REASON_REQUIRED');
    if (!Number.isInteger(amount) || amount <= 0) throw new AppError('POINTS_INVALID');
    awarded = { ...awarded, [teamId]: (awarded[teamId] ?? 0) + amount };
    pools = { ...pools, [teamId]: (pools[teamId] ?? 0) + amount };
  },

  async getTeamPool(teamId: string): Promise<TeamPool> {
    await wait();
    return { teamId, teamName: teamOf(teamId).name, pool: pools[teamId] ?? 0, suggestions: poolSuggestions(teamId) };
  },

  /** Splits the whole pool evenly; any remainder goes to the first person. Points only ever add. */
  async splitTeamPoints(teamId: string, personIds: string[], reason: string): Promise<void> {
    const pool = pools[teamId] ?? 0;
    if (personIds.length === 0 || pool <= 0) {
      await wait();
      throw new AppError('POINTS_INVALID');
    }
    const each = Math.floor(pool / personIds.length);
    const extra = pool - each * personIds.length;
    await Promise.all(
      personIds.map((id, i) => {
        const amount = each + (i === 0 ? extra : 0);
        return amount > 0 ? manageApi.addPoints(id, amount, reason) : Promise.resolve();
      }),
    );
    pools = { ...pools, [teamId]: 0 };
  },

  /** For rehearsals: back to "60 of 100 just checked in". */
  async reset(): Promise<void> {
    await wait();
    status = 'draft';
    pools = {};
    awarded = {};
  },
};
