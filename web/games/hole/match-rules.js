// Shared pure match-rule helpers; kept separate so winner logic is easy to verify.
/** Last Bite: buildings that are still standing. What the sea has taken no longer counts. */
export function countBuildings(buildings) {
  let count = 0;
  for (const building of buildings) if (building.state === 0) count++;
  return count;
}

export function respawnEligible(hole) {
  return !hole.noRespawn;
}

export function matchEndReason({ mode, aliveCount, staticLeft, lastEater, clockExpired }) {
  if (mode === 'bite' && staticLeft === 0 && lastEater) return 'last-bite';
  if (mode === 'standing' && aliveCount === 1) return 'last-standing';
  if (mode === 'standing' && aliveCount === 0) return 'empty';
  return clockExpired ? 'timeout' : null;
}

export function rankMatchHoles(holes, mode, reason, winner) {
  return [...holes].sort((a, b) => {
    if (mode === 'standing' && a.alive !== b.alive) return a.alive ? -1 : 1;
    if (mode === 'standing' && !a.alive && a.outAt !== b.outAt) return b.outAt - a.outAt;   // who held out longer
    if (mode === 'bite' && reason === 'last-bite' && a === winner) return -1;
    if (mode === 'bite' && reason === 'last-bite' && b === winner) return 1;
    return b.score - a.score;
  });
}
