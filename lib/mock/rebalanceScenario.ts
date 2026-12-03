import type { TeamHistory } from '../model/forecast';
import type { Station, Team, Volunteer } from '../model/rebalance';

/**
 * TEMPORARY (pitch demo): "100 signed up, 60 showed up" at the Rose Bowl.
 * The data is deterministic (seeded), so every run and every rehearsal shows the
 * same numbers as the slides. Team ids match the groups in lib/mock/manage.ts.
 * Simulated data, not real attendance.
 */

export const teams: Team[] = [
  { id: 'a', name: 'Concessions', leadName: 'Morgan Ellis' },
  { id: 'b', name: 'Gate crew', leadName: 'Chelsea Lee' },
  { id: 'c', name: 'Wayfinding', leadName: 'Casey Morgan' },
];

/**
 * 62 critical posts. With 60 checked in, 45 are staffed before the moves (72%)
 * and 60 after (96%): 6 spare people move first, then 9 from flex stations.
 */
export const stations: Station[] = [
  { id: 'b-bag', teamId: 'b', name: 'Bag check', priority: 'critical', posts: 15 },
  { id: 'b-scan', teamId: 'b', name: 'Ticket scan', priority: 'critical', posts: 14 },
  { id: 'b-greet', teamId: 'b', name: 'Greeters', priority: 'flex', posts: 6 },
  { id: 'a-stands', teamId: 'a', name: 'Food stands', priority: 'critical', posts: 18 },
  { id: 'a-restock', teamId: 'a', name: 'Restock runs', priority: 'flex', posts: 4 },
  { id: 'c-escort', teamId: 'c', name: 'Accessible seating', priority: 'critical', posts: 10 },
  { id: 'c-info', teamId: 'c', name: 'Info desk', priority: 'critical', posts: 5 },
  { id: 'c-maps', teamId: 'c', name: 'Map hand-out', priority: 'flex', posts: 5 },
];

/** Check-ins for the last 3 weeks, then today. Gate crew has an early call time. */
export const history: TeamHistory[] = [
  { teamId: 'a', signedUp: 33, showsByWeek: [24, 25, 26, 25] },
  { teamId: 'b', signedUp: 34, showsByWeek: [14, 13, 12, 12] },
  { teamId: 'c', signedUp: 33, showsByWeek: [21, 22, 23, 23] },
];
/** Weeks of history the forecast for today has seen. */
export const WEEKS_BEFORE_TODAY = 3;
/** What we learned drives no-shows, per team. Conditions, never people. */
export const drivers: Record<string, 'earlyCall' | null> = { a: null, b: 'earlyCall', c: null };

/** People from the rest of the mock data, so names and points line up across screens. */
const named: Record<string, { id: string; name: string }[]> = {
  a: [
    { id: 'rosa', name: 'Rosa Diaz' },
    { id: 'ben', name: 'Ben Clark' },
    { id: 'omar', name: 'Omar Haddad' },
  ],
  b: [
    { id: 'me', name: 'Jenaba Sow' },
    { id: 'ari', name: 'Ari Patel' },
    { id: 'lena', name: 'Lena Ortiz' },
    { id: 'marcus', name: 'Marcus Chen' },
    { id: 'dev', name: 'Dev Kapoor' },
    { id: 'sofia', name: 'Sofia Lopez' },
  ],
  c: [
    { id: 'priya', name: 'Jingwen Sun' },
    { id: 'tom', name: 'Tom Brooks' },
    { id: 'kim', name: 'Kim Nguyen' },
  ],
};

const FIRST = [
  'Alex', 'Bea', 'Carlos', 'Dana', 'Eli', 'Fatima', 'Gabe', 'Hana', 'Ivan', 'Jade', 'Kai', 'Luis', 'Mina', 'Noah',
  'Olga', 'Pablo', 'Quinn', 'Rae', 'Sam', 'Tara', 'Uma', 'Vic', 'Wes', 'Xena', 'Yara', 'Zack', 'Amir', 'Bianca',
  'Cole', 'Daria', 'Emil', 'Faye', 'Gus', 'Iris', 'Jon', 'Kira', 'Leo', 'Mateo', 'Nia', 'Owen',
];
const LAST = [
  'Abbott', 'Banks', 'Cruz', 'Duarte', 'Evans', 'Flores', 'Garcia', 'Hughes', 'Ito', 'James', 'Khan', 'Lam', 'Moreno',
  'Nash', 'Okafor', 'Park', 'Reyes', 'Silva', 'Tran', 'Usman', 'Vega', 'Wong', 'Young', 'Zhou',
];

/** Small seeded PRNG (mulberry32) so the roster is the same every run. */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildRoster(): Volunteer[] {
  const rand = seeded(28);
  const usedNames = new Set(Object.values(named).flat().map((p) => p.name));
  const nextName = () => {
    for (;;) {
      const name = `${FIRST[Math.floor(rand() * FIRST.length)]} ${LAST[Math.floor(rand() * LAST.length)]}`;
      if (!usedNames.has(name)) {
        usedNames.add(name);
        return name;
      }
    }
  };

  let n = 0;
  return history.flatMap((h) => {
    const others = teams.filter((t) => t.id !== h.teamId).map((t) => t.id);
    const people = [...named[h.teamId]];
    while (people.length < h.signedUp) people.push({ id: `v${String(++n).padStart(3, '0')}`, name: nextName() });

    // Who walked in today: the named people (so the other screens stay consistent), then a seeded pick.
    const showsToday = h.showsByWeek[WEEKS_BEFORE_TODAY];
    const order = people
      .map((p, i) => ({ id: p.id, key: i < named[h.teamId].length ? -1 : rand() }))
      .sort((x, y) => x.key - y.key)
      .slice(0, showsToday)
      .map((x) => x.id);
    const present = new Set(order);

    return people.map((p) => ({
      id: p.id,
      name: p.name,
      teamId: h.teamId,
      prefs: [h.teamId, others[Math.floor(rand() * others.length)]],
      flexOptIn: rand() < 0.45,
      movesThisMonth: Math.floor(rand() * 3),
      checkedIn: present.has(p.id),
    }));
  });
}
