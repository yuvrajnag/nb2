export interface BracketPlayer {
  id: string;
  name: string;
  seed: number;
}

export interface BracketMatch {
  id: string;
  round: number; // 0-based
  index: number; // 0-based within round
  matchNumber: number; // 1-based global label (M1, M2...)
  p1Id: string | null;
  p2Id: string | null;
  score1: number;
  score2: number;
  winnerId: string | null;
  isBye: boolean;
  isThirdPlace?: boolean;
  nextMatchId: string | null;
  nextSlot: 1 | 2 | null;
}

export interface BracketTournament {
  title: string;
  includeThirdPlace: boolean;
  players: BracketPlayer[];
  matches: BracketMatch[];
  totalRounds: number;
  createdAt: number;
}

export const SAMPLE_BRACKET_NAMES = [
  '@TUHIN',
  '@Dice',
  '@Kimche3e',
  '@TheOGGoose',
  '@zuriah',
  '@BabyBee',
  '@Zeuss',
  '@Hawtshot',
  '@Viinay',
  '@diviii',
  '@AD4RSHH',
  '@kithv',
  '@elevxn',
  '@eyn',
  '@ZO1R',
  '@srzt',
];

/**
 * Smart Plato-chat friendly name parser:
 * Supports one-per-line, comma/semicolon/pipe separated, numbered lists ("1. @Dice"),
 * bullets ("- zuriah"), and space-separated @mentions ("@TUHIN @Dice @Hawtshot").
 */
export function parsePlayerList(raw: string, max = 64): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  const chunks = trimmed.split(/[\n\r,;\t|]+/);
  const tokens: string[] = [];

  for (const chunk of chunks) {
    const c = chunk.trim();
    if (!c) continue;
    // Split inline " - " separators and whitespace-preceded @mentions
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

  // Deduplicate case-insensitively while preserving order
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

/** Standard balanced bracket seeding order (1v8, 4v5, 2v7, 3v6, etc.) */
function buildSeedOrder(bracketSize: number): number[] {
  let order = [1, 2];
  while (order.length < bracketSize) {
    const nextSize = order.length * 2;
    const expanded: number[] = [];
    for (const seed of order) {
      expanded.push(seed, nextSize + 1 - seed);
    }
    order = expanded;
  }
  return order;
}

export function getRoundLabel(round: number, totalRounds: number): string {
  const remaining = totalRounds - round;
  if (remaining === 1) return 'Final';
  if (remaining === 2) return 'Semifinals';
  if (remaining === 3) return 'Quarterfinals';
  return `Round ${round + 1}`;
}

export function createTournament(
  rawNames: string[],
  options: { title: string; shuffle: boolean; includeThirdPlace: boolean },
): BracketTournament {
  const ordered = options.shuffle ? shuffleArray(rawNames) : [...rawNames];
  const players: BracketPlayer[] = ordered.map((name, idx) => ({
    id: `pl-${idx + 1}`,
    name,
    seed: idx + 1,
  }));

  const count = players.length;
  let size = 2;
  while (size < count) size *= 2;
  const totalRounds = Math.round(Math.log2(size));
  const seedOrder = buildSeedOrder(size);

  const matches: BracketMatch[] = [];
  let matchCounter = 1;

  // Build rounds 0..totalRounds-1
  for (let r = 0; r < totalRounds; r += 1) {
    const matchCount = size / Math.pow(2, r + 1);
    for (let i = 0; i < matchCount; i += 1) {
      const id = `r${r}-m${i}`;
      const hasNext = r < totalRounds - 1;
      const nextMatchId = hasNext ? `r${r + 1}-m${Math.floor(i / 2)}` : null;
      const nextSlot: 1 | 2 | null = hasNext ? ((i % 2 === 0 ? 1 : 2) as 1 | 2) : null;

      let p1Id: string | null = null;
      let p2Id: string | null = null;

      if (r === 0) {
        const s1 = seedOrder[i * 2];
        const s2 = seedOrder[i * 2 + 1];
        p1Id = s1 <= count ? players[s1 - 1].id : null;
        p2Id = s2 <= count ? players[s2 - 1].id : null;
      }

      matches.push({
        id,
        round: r,
        index: i,
        matchNumber: matchCounter++,
        p1Id,
        p2Id,
        score1: 0,
        score2: 0,
        winnerId: null,
        isBye: false,
        nextMatchId,
        nextSlot,
      });
    }
  }

  // Optional 3rd-place match when at least 4 players (2+ rounds)
  if (options.includeThirdPlace && totalRounds >= 2) {
    matches.push({
      id: 'third-place',
      round: totalRounds - 1,
      index: 1,
      matchNumber: matchCounter++,
      p1Id: null,
      p2Id: null,
      score1: 0,
      score2: 0,
      winnerId: null,
      isBye: false,
      isThirdPlace: true,
      nextMatchId: null,
      nextSlot: null,
    });
  }

  const tournament: BracketTournament = {
    title: options.title.trim() || 'Nova Blaze Tournament',
    includeThirdPlace: options.includeThirdPlace && totalRounds >= 2,
    players,
    matches,
    totalRounds,
    createdAt: Date.now(),
  };

  return resolveAutomaticByes(tournament);
}

function syncThirdPlace(matches: BracketMatch[], totalRounds: number): void {
  const third = matches.find((m) => m.isThirdPlace);
  if (!third || totalRounds < 2) return;
  const semis = matches.filter((m) => !m.isThirdPlace && m.round === totalRounds - 2);
  const loserOf = (m: BracketMatch | undefined): string | null => {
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

function clearDownstream(matchesById: Map<string, BracketMatch>, startMatch: BracketMatch): void {
  let curr = startMatch;
  while (curr.nextMatchId && curr.nextSlot) {
    const next = matchesById.get(curr.nextMatchId);
    if (!next) break;
    if (curr.nextSlot === 1) next.p1Id = null;
    else next.p2Id = null;
    next.winnerId = null;
    next.score1 = 0;
    next.score2 = 0;
    next.isBye = false;
    curr = next;
  }
}

function resolveAutomaticByes(tournament: BracketTournament): BracketTournament {
  const nextMatches = tournament.matches.map((m) => ({ ...m }));
  const byId = new Map(nextMatches.map((m) => [m.id, m]));

  for (const m of nextMatches) {
    if (m.round === 0 && !m.isThirdPlace) {
      if (m.p1Id && !m.p2Id) {
        m.isBye = true;
        m.winnerId = m.p1Id;
        if (m.nextMatchId && m.nextSlot) {
          const target = byId.get(m.nextMatchId);
          if (target) {
            if (m.nextSlot === 1) target.p1Id = m.p1Id;
            else target.p2Id = m.p1Id;
          }
        }
      } else if (!m.p1Id && m.p2Id) {
        m.isBye = true;
        m.winnerId = m.p2Id;
        if (m.nextMatchId && m.nextSlot) {
          const target = byId.get(m.nextMatchId);
          if (target) {
            if (m.nextSlot === 1) target.p1Id = m.p2Id;
            else target.p2Id = m.p2Id;
          }
        }
      }
    }
  }

  syncThirdPlace(nextMatches, tournament.totalRounds);
  return { ...tournament, matches: nextMatches };
}

export function setMatchWinner(
  tournament: BracketTournament,
  matchId: string,
  winnerId: string,
  score1?: number,
  score2?: number,
): BracketTournament {
  const nextMatches = tournament.matches.map((m) => ({ ...m }));
  const byId = new Map(nextMatches.map((m) => [m.id, m]));
  const match = byId.get(matchId);
  if (!match || match.isBye) return tournament;
  if (winnerId !== match.p1Id && winnerId !== match.p2Id) return tournament;

  const changedWinner = match.winnerId !== winnerId;
  if (changedWinner && match.winnerId !== null) {
    clearDownstream(byId, match);
  }

  match.winnerId = winnerId;
  if (score1 !== undefined) match.score1 = Math.max(0, score1);
  if (score2 !== undefined) match.score2 = Math.max(0, score2);

  // If scores weren't manually incremented, default to clean 1-0
  if (score1 === undefined && score2 === undefined && match.score1 === 0 && match.score2 === 0) {
    match.score1 = winnerId === match.p1Id ? 1 : 0;
    match.score2 = winnerId === match.p2Id ? 1 : 0;
  }

  if (match.nextMatchId && match.nextSlot) {
    const target = byId.get(match.nextMatchId);
    if (target) {
      if (match.nextSlot === 1) target.p1Id = winnerId;
      else target.p2Id = winnerId;
    }
  }

  syncThirdPlace(nextMatches, tournament.totalRounds);
  return { ...tournament, matches: nextMatches };
}

export function adjustMatchScore(
  tournament: BracketTournament,
  matchId: string,
  slot: 1 | 2,
  delta: number,
): BracketTournament {
  const nextMatches = tournament.matches.map((m) => {
    if (m.id !== matchId) return m;
    if (slot === 1) return { ...m, score1: Math.max(0, Math.min(99, m.score1 + delta)) };
    return { ...m, score2: Math.max(0, Math.min(99, m.score2 + delta)) };
  });
  return { ...tournament, matches: nextMatches };
}

export function resetMatchResult(
  tournament: BracketTournament,
  matchId: string,
): BracketTournament {
  const nextMatches = tournament.matches.map((m) => ({ ...m }));
  const byId = new Map(nextMatches.map((m) => [m.id, m]));
  const match = byId.get(matchId);
  if (!match || match.isBye) return tournament;

  clearDownstream(byId, match);
  match.winnerId = null;
  match.score1 = 0;
  match.score2 = 0;

  syncThirdPlace(nextMatches, tournament.totalRounds);
  return { ...tournament, matches: nextMatches };
}

export function formatRoundForChat(
  tournament: BracketTournament,
  round: number,
): string {
  const playersById = new Map(tournament.players.map((p) => [p.id, p.name]));
  const label = getRoundLabel(round, tournament.totalRounds).toUpperCase();
  const matches = tournament.matches.filter((m) => m.round === round && !m.isBye);
  const lines = [`⚔️ ${tournament.title.toUpperCase()} — ${label}`];
  matches.forEach((m, idx) => {
    const p1 = m.p1Id ? playersById.get(m.p1Id) ?? 'TBD' : 'TBD';
    const p2 = m.p2Id ? playersById.get(m.p2Id) ?? 'TBD' : 'TBD';
    const prefix = m.isThirdPlace ? '🥉 3rd Place' : `${idx + 1})`;
    if (m.winnerId) {
      const winName = playersById.get(m.winnerId) ?? '';
      lines.push(`${prefix} ${p1} vs ${p2} → 🏆 ${winName}`);
    } else {
      lines.push(`${prefix} ${p1} vs ${p2}`);
    }
  });
  return lines.join('\n');
}

export function formatResultsForChat(tournament: BracketTournament): string {
  const playersById = new Map(tournament.players.map((p) => [p.id, p.name]));
  const finalMatch = tournament.matches.find(
    (m) => !m.isThirdPlace && m.round === tournament.totalRounds - 1,
  );
  const thirdMatch = tournament.matches.find((m) => m.isThirdPlace);

  const lines = [`🏆 ${tournament.title.toUpperCase()} — RESULTS`];
  if (finalMatch?.winnerId) {
    const champ = playersById.get(finalMatch.winnerId) ?? '';
    const runnerId =
      finalMatch.winnerId === finalMatch.p1Id ? finalMatch.p2Id : finalMatch.p1Id;
    const runner = runnerId ? playersById.get(runnerId) ?? '' : '';
    lines.push(`🥇 1st Place: ${champ}`);
    if (runner) lines.push(`🥈 2nd Place: ${runner}`);
  }
  if (thirdMatch?.winnerId) {
    const third = playersById.get(thirdMatch.winnerId) ?? '';
    if (third) lines.push(`🥉 3rd Place: ${third}`);
  }
  return lines.join('\n');
}
