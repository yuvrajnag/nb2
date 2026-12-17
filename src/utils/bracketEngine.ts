export type BracketFormat = 'single_elim' | 'double_elim' | 'round_robin' | 'groups';
export type MatchLane = 'winners' | 'losers' | 'grand_final' | 'third_place' | 'round_robin' | 'group';

export interface BracketPlayer {
  id: string;
  name: string;
  seed: number;
  group?: string;
}

export interface BracketMatch {
  id: string;
  lane: MatchLane;
  group?: string;
  round: number; // 0-based within its lane
  index: number;
  matchNumber: number;
  p1Id: string | null;
  p2Id: string | null;
  score1: number;
  score2: number;
  winnerId: string | null;
  isBye: boolean;
  nextWinMatchId: string | null;
  nextWinSlot: 1 | 2 | null;
  nextLoseMatchId: string | null;
  nextLoseSlot: 1 | 2 | null;
}

export interface BracketStanding {
  playerId: string;
  name: string;
  seed: number;
  group?: string;
  played: number;
  wins: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
  diff: number;
}

export interface BracketTournament {
  title: string;
  format: BracketFormat;
  includeThirdPlace: boolean;
  groupCount: number;
  knockoutStarted: boolean;
  players: BracketPlayer[];
  matches: BracketMatch[];
  winnersRounds: number;
  losersRounds: number;
  createdAt: number;
}

export const MAX_BRACKET_PLAYERS = 100;

export const SAMPLE_BRACKET_NAMES = [
  '@TUHIN', '@Dice', '@Kimche3e', '@TheOGGoose', '@zuriah', '@X1_i',
  '@BabyBee', '@Zeuss', '@diviii', '@Viinay', '@phew', '@AD4RSHH',
  '@kithv', '@elevxn', '@eyn', '@ZO1R', '@srzt', '@eos', '@Afrizzle', '@Hawtshot',
];

export function generateDemoNames(count: number): string[] {
  const safe = Math.min(MAX_BRACKET_PLAYERS, Math.max(2, count));
  const out: string[] = [];
  for (let i = 0; i < safe; i += 1) {
    out.push(SAMPLE_BRACKET_NAMES[i] ?? `@Player${i + 1}`);
  }
  return out;
}

export function parsePlayerList(raw: string, max = MAX_BRACKET_PLAYERS): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const chunks = trimmed.split(/[\n\r,;\t|]+/);
  const tokens: string[] = [];

  for (const chunk of chunks) {
    const c = chunk.trim();
    if (!c) continue;
    const dashParts = c.split(/\s+[-–—]\s+/);
    for (const part of dashParts) {
      const atParts = part.trim().split(/\s+(?=@\S)/);
      for (const piece of atParts) {
        let clean = piece.trim();
        clean = clean.replace(/^["'`]+|["'`]+$/g, '').trim();
        clean = clean.replace(/^#?\d{1,3}\s*[.)\-:]\s+/, '').trim();
        clean = clean.replace(/^[-•*–—]+\s+/, '').trim();
        clean = clean.replace(/\s+/g, ' ').trim();
        if (clean) tokens.push(clean);
      }
    }
  }

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const name of tokens) {
    const key = name.replace(/^@+/, '').toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(name.slice(0, 26));
    if (unique.length >= max) break;
  }
  return unique;
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSeedOrder(size: number): number[] {
  let order = [1, 2];
  while (order.length < size) {
    const nextSize = order.length * 2;
    const expanded: number[] = [];
    for (const seed of order) {
      expanded.push(seed, nextSize + 1 - seed);
    }
    order = expanded;
  }
  return order;
}

export function getElimRoundLabel(round: number, totalRounds: number, lane: MatchLane = 'winners'): string {
  if (lane === 'grand_final') return 'Grand Final';
  if (lane === 'third_place') return '3rd Place';
  if (lane === 'losers') {
    if (round === totalRounds - 1) return 'Losers Final';
    if (round === totalRounds - 2) return 'Losers Semi';
    return `Losers R${round + 1}`;
  }
  const rem = totalRounds - round;
  if (rem === 1) return 'Final';
  if (rem === 2) return 'Semifinals';
  if (rem === 3) return 'Quarterfinals';
  return `Round ${round + 1}`;
}

/** Circle-method Round Robin pairings for any participant list */
function generateRoundRobinMatches(
  list: BracketPlayer[],
  lane: 'round_robin' | 'group',
  startMatchNum: number,
  groupName?: string,
): { matches: BracketMatch[]; nextNum: number; rounds: number } {
  const ids: Array<string | null> = list.map((p) => p.id);
  if (ids.length % 2 === 1) ids.push(null);
  const n = ids.length;
  const totalRounds = n - 1;
  const half = n / 2;
  const matches: BracketMatch[] = [];
  let num = startMatchNum;

  const rot = [...ids];
  for (let r = 0; r < totalRounds; r += 1) {
    let idxInRound = 0;
    for (let i = 0; i < half; i += 1) {
      const a = rot[i];
      const b = rot[n - 1 - i];
      if (!a || !b) continue;
      matches.push({
        id: `${groupName ? `g${groupName}-` : 'rr-'}r${r}-m${idxInRound}`,
        lane,
        group: groupName,
        round: r,
        index: idxInRound,
        matchNumber: num++,
        p1Id: a,
        p2Id: b,
        score1: 0,
        score2: 0,
        winnerId: null,
        isBye: false,
        nextWinMatchId: null,
        nextWinSlot: null,
        nextLoseMatchId: null,
        nextLoseSlot: null,
      });
      idxInRound += 1;
    }
    const last = rot.pop()!;
    rot.splice(1, 0, last);
  }
  return { matches, nextNum: num, rounds: totalRounds };
}

function buildSingleElimMatches(
  players: BracketPlayer[],
  includeThirdPlace: boolean,
  startNum = 1,
): { matches: BracketMatch[]; winnersRounds: number } {
  const count = players.length;
  let size = 2;
  while (size < count) size *= 2;
  const totalRounds = Math.round(Math.log2(size));
  const seedOrder = buildSeedOrder(size);

  const matches: BracketMatch[] = [];
  let num = startNum;

  for (let r = 0; r < totalRounds; r += 1) {
    const matchCount = size / Math.pow(2, r + 1);
    for (let i = 0; i < matchCount; i += 1) {
      const hasNext = r < totalRounds - 1;
      let p1Id: string | null = null;
      let p2Id: string | null = null;
      if (r === 0) {
        const s1 = seedOrder[i * 2];
        const s2 = seedOrder[i * 2 + 1];
        p1Id = s1 <= count ? players[s1 - 1].id : null;
        p2Id = s2 <= count ? players[s2 - 1].id : null;
      }
      matches.push({
        id: `w-r${r}-m${i}`,
        lane: 'winners',
        round: r,
        index: i,
        matchNumber: num++,
        p1Id,
        p2Id,
        score1: 0,
        score2: 0,
        winnerId: null,
        isBye: false,
        nextWinMatchId: hasNext ? `w-r${r + 1}-m${Math.floor(i / 2)}` : null,
        nextWinSlot: hasNext ? ((i % 2 === 0 ? 1 : 2) as 1 | 2) : null,
        nextLoseMatchId: null,
        nextLoseSlot: null,
      });
    }
  }

  if (includeThirdPlace && totalRounds >= 2) {
    matches.push({
      id: 'third-place',
      lane: 'third_place',
      round: totalRounds - 1,
      index: 1,
      matchNumber: num++,
      p1Id: null,
      p2Id: null,
      score1: 0,
      score2: 0,
      winnerId: null,
      isBye: false,
      nextWinMatchId: null,
      nextWinSlot: null,
      nextLoseMatchId: null,
      nextLoseSlot: null,
    });
  }

  return { matches, winnersRounds: totalRounds };
}

function buildDoubleElimMatches(players: BracketPlayer[]): {
  matches: BracketMatch[];
  winnersRounds: number;
  losersRounds: number;
} {
  const count = players.length;
  let size = 4;
  while (size < count) size *= 2;
  if (count <= 2) {
    const single = buildSingleElimMatches(players, false);
    return { matches: single.matches, winnersRounds: single.winnersRounds, losersRounds: 0 };
  }

  const wRounds = Math.round(Math.log2(size));
  const lRounds = (wRounds - 1) * 2;
  const seedOrder = buildSeedOrder(size);
  const matches: BracketMatch[] = [];
  let num = 1;

  // Winners bracket
  for (let r = 0; r < wRounds; r += 1) {
    const mCount = size / Math.pow(2, r + 1);
    for (let i = 0; i < mCount; i += 1) {
      let p1Id: string | null = null;
      let p2Id: string | null = null;
      if (r === 0) {
        const s1 = seedOrder[i * 2];
        const s2 = seedOrder[i * 2 + 1];
        p1Id = s1 <= count ? players[s1 - 1].id : null;
        p2Id = s2 <= count ? players[s2 - 1].id : null;
      }

      const nextWinMatchId = r < wRounds - 1 ? `w-r${r + 1}-m${Math.floor(i / 2)}` : 'grand-final';
      const nextWinSlot: 1 | 2 = r < wRounds - 1 ? ((i % 2 === 0 ? 1 : 2) as 1 | 2) : 1;

      let nextLoseMatchId: string | null = null;
      let nextLoseSlot: 1 | 2 | null = null;
      if (r === 0) {
        nextLoseMatchId = `l-r0-m${Math.floor(i / 2)}`;
        nextLoseSlot = (i % 2 === 0 ? 1 : 2) as 1 | 2;
      } else {
        const targetLRound = r * 2 - 1;
        const targetIdx = mCount - 1 - i; // mirror to avoid early rematches
        nextLoseMatchId = `l-r${targetLRound}-m${targetIdx}`;
        nextLoseSlot = 2;
      }

      matches.push({
        id: `w-r${r}-m${i}`,
        lane: 'winners',
        round: r,
        index: i,
        matchNumber: num++,
        p1Id,
        p2Id,
        score1: 0,
        score2: 0,
        winnerId: null,
        isBye: false,
        nextWinMatchId,
        nextWinSlot,
        nextLoseMatchId,
        nextLoseSlot,
      });
    }
  }

  // Losers bracket
  for (let lr = 0; lr < lRounds; lr += 1) {
    const mCount = size / Math.pow(2, Math.floor(lr / 2) + 2);
    for (let i = 0; i < mCount; i += 1) {
      const isLastLosers = lr === lRounds - 1;
      const isEven = lr % 2 === 0;
      const nextWinMatchId = isLastLosers
        ? 'grand-final'
        : isEven
          ? `l-r${lr + 1}-m${i}`
          : `l-r${lr + 1}-m${Math.floor(i / 2)}`;
      const nextWinSlot: 1 | 2 = isLastLosers
        ? 2
        : isEven
          ? 1
          : ((i % 2 === 0 ? 1 : 2) as 1 | 2);

      matches.push({
        id: `l-r${lr}-m${i}`,
        lane: 'losers',
        round: lr,
        index: i,
        matchNumber: num++,
        p1Id: null,
        p2Id: null,
        score1: 0,
        score2: 0,
        winnerId: null,
        isBye: false,
        nextWinMatchId,
        nextWinSlot,
        nextLoseMatchId: null,
        nextLoseSlot: null,
      });
    }
  }

  // Grand Final
  matches.push({
    id: 'grand-final',
    lane: 'grand_final',
    round: 0,
    index: 0,
    matchNumber: num++,
    p1Id: null,
    p2Id: null,
    score1: 0,
    score2: 0,
    winnerId: null,
    isBye: false,
    nextWinMatchId: null,
    nextWinSlot: null,
    nextLoseMatchId: null,
    nextLoseSlot: null,
  });

  return { matches, winnersRounds: wRounds, losersRounds: lRounds };
}

function resolveByes(matches: BracketMatch[], winnersRounds: number): BracketMatch[] {
  const cloned = matches.map((m) => ({ ...m }));
  const byId = new Map(cloned.map((m) => [m.id, m]));

  // Pass 1: resolve Round 0 Winners byes
  for (const m of cloned) {
    if (m.lane === 'winners' && m.round === 0) {
      if (m.p1Id && !m.p2Id) {
        m.isBye = true;
        m.winnerId = m.p1Id;
        if (m.nextWinMatchId && m.nextWinSlot) {
          const t = byId.get(m.nextWinMatchId);
          if (t) {
            if (m.nextWinSlot === 1) t.p1Id = m.p1Id;
            else t.p2Id = m.p1Id;
          }
        }
      } else if (!m.p1Id && m.p2Id) {
        m.isBye = true;
        m.winnerId = m.p2Id;
        if (m.nextWinMatchId && m.nextWinSlot) {
          const t = byId.get(m.nextWinMatchId);
          if (t) {
            if (m.nextWinSlot === 1) t.p1Id = m.p2Id;
            else t.p2Id = m.p2Id;
          }
        }
      } else if (!m.p1Id && !m.p2Id) {
        m.isBye = true;
      }
    }
  }

  // Pass 2: mark Losers R0 matches fed solely by Round 0 byes cleanly
  const losersFeeders = new Map<string, BracketMatch[]>();
  for (const m of cloned) {
    if (m.nextLoseMatchId) {
      const arr = losersFeeders.get(m.nextLoseMatchId) ?? [];
      arr.push(m);
      losersFeeders.set(m.nextLoseMatchId, arr);
    }
  }
  for (const m of cloned) {
    if (m.lane === 'losers' && m.round === 0) {
      const feeders = losersFeeders.get(m.id) ?? [];
      if (feeders.length > 0 && feeders.every((f) => f.isBye)) {
        m.isBye = true;
      }
    }
  }

  syncThirdPlace(cloned, winnersRounds);
  return cloned;
}

function syncThirdPlace(matches: BracketMatch[], winnersRounds: number): void {
  const third = matches.find((m) => m.lane === 'third_place');
  if (!third || winnersRounds < 2) return;
  const semis = matches.filter((m) => m.lane === 'winners' && m.round === winnersRounds - 2);
  const loserOf = (m?: BracketMatch): string | null => {
    if (!m || !m.winnerId || !m.p1Id || !m.p2Id) return null;
    return m.winnerId === m.p1Id ? m.p2Id : m.p1Id;
  };
  const nextP1 = loserOf(semis[0]);
  const nextP2 = loserOf(semis[1]);
  if (third.p1Id !== nextP1 || third.p2Id !== nextP2) {
    third.p1Id = nextP1;
    third.p2Id = nextP2;
    if (third.winnerId && third.winnerId !== nextP1 && third.winnerId !== nextP2) {
      third.winnerId = null;
      third.score1 = 0;
      third.score2 = 0;
    }
  }
}

export function createTournament(
  rawNames: string[],
  options: {
    title: string;
    format: BracketFormat;
    shuffle: boolean;
    includeThirdPlace: boolean;
    groupCount?: number;
  },
): BracketTournament {
  const ordered = options.shuffle ? shuffleArray(rawNames) : [...rawNames];
  const players: BracketPlayer[] = ordered.map((name, idx) => ({
    id: `pl-${idx + 1}`,
    name,
    seed: idx + 1,
  }));

  const title = options.title.trim() || 'Nova Blaze Tournament';

  if (options.format === 'round_robin') {
    const rr = generateRoundRobinMatches(players, 'round_robin', 1);
    return {
      title,
      format: 'round_robin',
      includeThirdPlace: false,
      groupCount: 1,
      knockoutStarted: false,
      players,
      matches: rr.matches,
      winnersRounds: rr.rounds,
      losersRounds: 0,
      createdAt: Date.now(),
    };
  }

  if (options.format === 'groups') {
    const gCount = Math.min(
      Math.max(2, options.groupCount ?? (players.length >= 16 ? 4 : 2)),
      Math.max(2, Math.floor(players.length / 2)),
    );
    const groupLetters = Array.from({ length: gCount }, (_, i) => String.fromCharCode(65 + i));
    const buckets: BracketPlayer[][] = Array.from({ length: gCount }, () => []);
    // Snake draft into groups for balanced seeding
    players.forEach((p, idx) => {
      const cycle = Math.floor(idx / gCount);
      const pos = idx % gCount;
      const gIdx = cycle % 2 === 0 ? pos : gCount - 1 - pos;
      p.group = groupLetters[gIdx];
      buckets[gIdx].push(p);
    });

    const matches: BracketMatch[] = [];
    let num = 1;
    let maxRounds = 0;
    buckets.forEach((bucket, idx) => {
      const res = generateRoundRobinMatches(bucket, 'group', num, groupLetters[idx]);
      matches.push(...res.matches);
      num = res.nextNum;
      maxRounds = Math.max(maxRounds, res.rounds);
    });

    return {
      title,
      format: 'groups',
      includeThirdPlace: options.includeThirdPlace,
      groupCount: gCount,
      knockoutStarted: false,
      players,
      matches,
      winnersRounds: maxRounds,
      losersRounds: 0,
      createdAt: Date.now(),
    };
  }

  if (options.format === 'double_elim') {
    const de = buildDoubleElimMatches(players);
    return {
      title,
      format: 'double_elim',
      includeThirdPlace: false,
      groupCount: 1,
      knockoutStarted: true,
      players,
      matches: resolveByes(de.matches, de.winnersRounds),
      winnersRounds: de.winnersRounds,
      losersRounds: de.losersRounds,
      createdAt: Date.now(),
    };
  }

  const se = buildSingleElimMatches(players, options.includeThirdPlace);
  return {
    title,
    format: 'single_elim',
    includeThirdPlace: options.includeThirdPlace && se.winnersRounds >= 2,
    groupCount: 1,
    knockoutStarted: true,
    players,
    matches: resolveByes(se.matches, se.winnersRounds),
    winnersRounds: se.winnersRounds,
    losersRounds: 0,
    createdAt: Date.now(),
  };
}

export function startGroupKnockout(tournament: BracketTournament): BracketTournament {
  if (tournament.format !== 'groups') return tournament;
  const standings = computeStandings(tournament);
  const groups = Array.from(new Set(tournament.players.map((p) => p.group).filter(Boolean))) as string[];
  const qualified: BracketPlayer[] = [];

  groups.forEach((g) => {
    const top2 = standings.filter((s) => s.group === g).slice(0, 2);
    top2.forEach((s) => {
      const orig = tournament.players.find((p) => p.id === s.playerId);
      if (orig) qualified.push({ ...orig });
    });
  });

  if (qualified.length < 2) return tournament;
  const seeded = qualified.map((p, idx) => ({ ...p, seed: idx + 1 }));
  const keepGroupMatches = tournament.matches.filter((m) => m.lane === 'group');
  const startNum = keepGroupMatches.length + 1;
  const knockout = buildSingleElimMatches(seeded, tournament.includeThirdPlace, startNum);
  const resolvedKo = resolveByes(knockout.matches, knockout.winnersRounds);

  return {
    ...tournament,
    knockoutStarted: true,
    winnersRounds: knockout.winnersRounds,
    matches: [...keepGroupMatches, ...resolvedKo],
  };
}

function clearDownstream(byId: Map<string, BracketMatch>, startMatch: BracketMatch): void {
  const queue: Array<{ id: string; slot: 1 | 2 }> = [];
  if (startMatch.nextWinMatchId && startMatch.nextWinSlot) {
    queue.push({ id: startMatch.nextWinMatchId, slot: startMatch.nextWinSlot });
  }
  if (startMatch.nextLoseMatchId && startMatch.nextLoseSlot) {
    queue.push({ id: startMatch.nextLoseMatchId, slot: startMatch.nextLoseSlot });
  }

  const visited = new Set<string>();
  while (queue.length > 0) {
    const { id, slot } = queue.shift()!;
    const m = byId.get(id);
    if (!m) continue;
    if (slot === 1) m.p1Id = null;
    else m.p2Id = null;
    const hadWinner = m.winnerId !== null;
    m.winnerId = null;
    m.score1 = 0;
    m.score2 = 0;
    if (hadWinner && !visited.has(m.id)) {
      visited.add(m.id);
      if (m.nextWinMatchId && m.nextWinSlot) {
        queue.push({ id: m.nextWinMatchId, slot: m.nextWinSlot });
      }
      if (m.nextLoseMatchId && m.nextLoseSlot) {
        queue.push({ id: m.nextLoseMatchId, slot: m.nextLoseSlot });
      }
    }
  }
}

export function setMatchWinner(
  tournament: BracketTournament,
  matchId: string,
  winnerId: string,
): BracketTournament {
  const nextMatches = tournament.matches.map((m) => ({ ...m }));
  const byId = new Map(nextMatches.map((m) => [m.id, m]));
  const match = byId.get(matchId);
  if (!match || match.isBye) return tournament;
  if (winnerId !== match.p1Id && winnerId !== match.p2Id) return tournament;

  if (match.winnerId !== null && match.winnerId !== winnerId) {
    clearDownstream(byId, match);
  }

  match.winnerId = winnerId;
  if (match.score1 === 0 && match.score2 === 0) {
    match.score1 = winnerId === match.p1Id ? 1 : 0;
    match.score2 = winnerId === match.p2Id ? 1 : 0;
  }

  const loserId = winnerId === match.p1Id ? match.p2Id : match.p1Id;

  if (match.nextWinMatchId && match.nextWinSlot) {
    const target = byId.get(match.nextWinMatchId);
    if (target) {
      if (match.nextWinSlot === 1) target.p1Id = winnerId;
      else target.p2Id = winnerId;
    }
  }

  if (match.nextLoseMatchId && match.nextLoseSlot && loserId) {
    const target = byId.get(match.nextLoseMatchId);
    if (target) {
      if (match.nextLoseSlot === 1) target.p1Id = loserId;
      else target.p2Id = loserId;
      // Auto-advance if the paired feeder into this losers match was a bye
      if (target.lane === 'losers' && target.round === 0) {
        const feeders = nextMatches.filter((f) => f.nextLoseMatchId === target.id);
        const otherIsBye = feeders.some((f) => f.id !== match.id && f.isBye);
        if (otherIsBye && ((target.p1Id && !target.p2Id) || (!target.p1Id && target.p2Id))) {
          target.isBye = true;
          target.winnerId = loserId;
          if (target.nextWinMatchId && target.nextWinSlot) {
            const lNext = byId.get(target.nextWinMatchId);
            if (lNext) {
              if (target.nextWinSlot === 1) lNext.p1Id = loserId;
              else lNext.p2Id = loserId;
            }
          }
        }
      }
    }
  }

  syncThirdPlace(nextMatches, tournament.winnersRounds);
  return { ...tournament, matches: nextMatches };
}

export function adjustMatchScore(
  tournament: BracketTournament,
  matchId: string,
  slot: 1 | 2,
  delta: number,
): BracketTournament {
  return {
    ...tournament,
    matches: tournament.matches.map((m) => {
      if (m.id !== matchId) return m;
      return slot === 1
        ? { ...m, score1: Math.max(0, Math.min(99, m.score1 + delta)) }
        : { ...m, score2: Math.max(0, Math.min(99, m.score2 + delta)) };
    }),
  };
}

export function resetMatchResult(tournament: BracketTournament, matchId: string): BracketTournament {
  const nextMatches = tournament.matches.map((m) => ({ ...m }));
  const byId = new Map(nextMatches.map((m) => [m.id, m]));
  const match = byId.get(matchId);
  if (!match || match.isBye) return tournament;
  clearDownstream(byId, match);
  match.winnerId = null;
  match.score1 = 0;
  match.score2 = 0;
  syncThirdPlace(nextMatches, tournament.winnersRounds);
  return { ...tournament, matches: nextMatches };
}

export function computeStandings(tournament: BracketTournament): BracketStanding[] {
  const map = new Map<string, BracketStanding>();
  for (const p of tournament.players) {
    map.set(p.id, {
      playerId: p.id,
      name: p.name,
      seed: p.seed,
      group: p.group,
      played: 0,
      wins: 0,
      losses: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      diff: 0,
    });
  }

  for (const m of tournament.matches) {
    if (m.lane !== 'round_robin' && m.lane !== 'group') continue;
    if (!m.winnerId || !m.p1Id || !m.p2Id) continue;
    const s1 = map.get(m.p1Id);
    const s2 = map.get(m.p2Id);
    if (!s1 || !s2) continue;
    s1.played += 1;
    s2.played += 1;
    s1.pointsFor += m.score1;
    s1.pointsAgainst += m.score2;
    s2.pointsFor += m.score2;
    s2.pointsAgainst += m.score1;
    if (m.winnerId === m.p1Id) {
      s1.wins += 1;
      s2.losses += 1;
    } else {
      s2.wins += 1;
      s1.losses += 1;
    }
    s1.diff = s1.pointsFor - s1.pointsAgainst;
    s2.diff = s2.pointsFor - s2.pointsAgainst;
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.diff !== a.diff) return b.diff - a.diff;
    if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
    return a.seed - b.seed;
  });
}

export function getTournamentChampion(tournament: BracketTournament): {
  champion: BracketPlayer | null;
  runnerUp: BracketPlayer | null;
  thirdPlace: BracketPlayer | null;
} {
  const byId = new Map(tournament.players.map((p) => [p.id, p]));

  if (tournament.format === 'round_robin') {
    const allDone =
      tournament.matches.length > 0 && tournament.matches.every((m) => Boolean(m.winnerId));
    if (!allDone) return { champion: null, runnerUp: null, thirdPlace: null };
    const st = computeStandings(tournament);
    return {
      champion: st[0] ? byId.get(st[0].playerId) ?? null : null,
      runnerUp: st[1] ? byId.get(st[1].playerId) ?? null : null,
      thirdPlace: st[2] ? byId.get(st[2].playerId) ?? null : null,
    };
  }

  if (tournament.format === 'double_elim') {
    const gf = tournament.matches.find((m) => m.lane === 'grand_final');
    const lf = tournament.matches.find(
      (m) => m.lane === 'losers' && m.round === tournament.losersRounds - 1,
    );
    const champ = gf?.winnerId ? byId.get(gf.winnerId) ?? null : null;
    const runnerId = gf?.winnerId ? (gf.winnerId === gf.p1Id ? gf.p2Id : gf.p1Id) : null;
    const thirdId = lf?.winnerId ? (lf.winnerId === lf.p1Id ? lf.p2Id : lf.p1Id) : null;
    return {
      champion: champ,
      runnerUp: runnerId ? byId.get(runnerId) ?? null : null,
      thirdPlace: thirdId ? byId.get(thirdId) ?? null : null,
    };
  }

  if (tournament.format === 'groups' && !tournament.knockoutStarted) {
    return { champion: null, runnerUp: null, thirdPlace: null };
  }

  const finalMatch = tournament.matches.find(
    (m) => m.lane === 'winners' && m.round === tournament.winnersRounds - 1,
  );
  const thirdMatch = tournament.matches.find((m) => m.lane === 'third_place');
  const champ = finalMatch?.winnerId ? byId.get(finalMatch.winnerId) ?? null : null;
  const runnerId = finalMatch?.winnerId
    ? finalMatch.winnerId === finalMatch.p1Id
      ? finalMatch.p2Id
      : finalMatch.p1Id
    : null;
  return {
    champion: champ,
    runnerUp: runnerId ? byId.get(runnerId) ?? null : null,
    thirdPlace: thirdMatch?.winnerId ? byId.get(thirdMatch.winnerId) ?? null : null,
  };
}

export function formatMatchesForChat(title: string, label: string, matches: BracketMatch[], players: BracketPlayer[]): string {
  const byId = new Map(players.map((p) => [p.id, p.name]));
  const lines = [`${title.toUpperCase()} — ${label.toUpperCase()}`];
  matches
    .filter((m) => !m.isBye)
    .forEach((m, idx) => {
      const p1 = m.p1Id ? byId.get(m.p1Id) ?? 'TBD' : 'TBD';
      const p2 = m.p2Id ? byId.get(m.p2Id) ?? 'TBD' : 'TBD';
      if (m.winnerId) {
        const w = byId.get(m.winnerId) ?? '';
        lines.push(`${idx + 1}) ${p1} vs ${p2} -> WINNER: ${w}`);
      } else {
        lines.push(`${idx + 1}) ${p1} vs ${p2}`);
      }
    });
  return lines.join('\n');
}

export function formatResultsForChat(tournament: BracketTournament): string {
  const { champion, runnerUp, thirdPlace } = getTournamentChampion(tournament);
  const lines = [`${tournament.title.toUpperCase()} — FINAL RESULTS`];
  if (champion) lines.push(`1st Place: ${champion.name}`);
  if (runnerUp) lines.push(`2nd Place: ${runnerUp.name}`);
  if (thirdPlace) lines.push(`3rd Place: ${thirdPlace.name}`);
  return lines.join('\n');
}
