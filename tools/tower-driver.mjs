// Shared simulation driver for the Tower Streams balance sim + debug tool.
// The driver string runs INSIDE the game's scope (appended after the game script).
export function makeDriver({ dt, decide, decideRandom, cap, debug = false }) {
  return `
globalThis.__sim = (() => {
  const DT = ${dt}, DECIDE = ${decide}, DECIDE_RND = ${decideRandom ?? decide}, CAP = ${cap};

  // same-owner troops can circulate forever between two max-level towers and
  // explode into thousands; cap the field (invisible in normal play, both runs)
  const __spawn0 = spawn;
  spawn = function (t, tid, owner) { if (G.troops.length >= 500) return; __spawn0(t, tid, owner); };

  const __log = ${debug ? '[]' : 'null'};
  function ev() { if (__log) __log.push([Math.round(G.time)].concat([].slice.call(arguments))); }

  function start(diff, seed) {
    Math.random = mulberry(seed);
    save.diff = diff; save.tut = 1;
    LEVELS[RND] = randomLevel();
    newGame(RND);
    running = true;
    ev('map', G.L.name, G.towers.map(t => t.owner + ':' + t.level).join(' '),
       'bots=' + G.bots.map(b => b.pers + '/' + b.skill.toFixed(2)).join(','));
  }
  function step() { update(DT); }
  function over() { return G.over; }
  function time() { return G.time; }
  function summary() {
    let mine = 0, foes = 0;
    for (const t of G.towers) { if (t.owner === 1) mine++; else if (t.owner >= 2) foes++; }
    return { mine, foes, caps: G.stats.caps };
  }

  /* ---------- rate model (troops/sec along each edge) ---------- */
  function sProd(t) { return (PROD_BASE + t.level * PROD_PER_LEVEL) * (t.type === 'f' ? FORT_PROD_MULT : 1); }
  function sIn1(tid) {                       // rate I already pour into tid
    let r = 0;
    for (const s of G.towers) if (s.owner === 1 && s.links.length && s.links.indexOf(tid) >= 0) r += sProd(s) / s.links.length;
    return r;
  }
  function sInEnemy(tid) {                   // rate enemies pour into tid (incl. attacking grays)
    let r = 0;
    for (const s of G.towers) if (s.owner >= 2 && s.links.length && s.links.indexOf(tid) >= 0) r += sProd(s) / s.links.length;
    return r;
  }

  /* --- random player: careless links, no reading of the board --- */
  function decideRandom() {
    const mine = G.towers.filter(t => t.owner === 1);
    if (!mine.length) return;
    if (Math.random() < 0.22) {                       // cuts lines for no reason
      const linked = mine.filter(t => t.links.length);
      if (linked.length) {
        const s = linked[Math.floor(Math.random() * linked.length)];
        dropLink(s, Math.floor(Math.random() * s.links.length), false);
        ev('random-cut');
        return;
      }
    }
    const srcs = mine.filter(t => t.links.length < slotsOf(t.level));
    if (!srcs.length) return;
    const s = srcs[Math.floor(Math.random() * srcs.length)];
    const tgts = G.towers.filter(t => t !== s && !s.links.includes(t.id) && !blocked(s, t));
    if (!tgts.length) return;
    addLink(s, tgts[Math.floor(Math.random() * tgts.length)].id, false);
    ev('random-link');
  }

  /* --- sensible player: defend under fire, take free grays, only attack
         where troops/sec actually win the lane, cut hopeless lines --- */
  function decideSensible() {
    const mine = G.towers.filter(t => t.owner === 1);
    if (!mine.length) return;
    const th = threatMap();
    const free = t => t.links.length < slotsOf(t.level);
    const busy = s => th[s.id] >= Math.max(3, s.level * 0.6);   // source under heavy fire itself

    // stacked net for a target: actual incoming rate + up to 3 free sources.
    // cut and plan MUST agree on this number or they flip-flop (link/cut/link...).
    const stackNet = t => {
      const growth = (t.owner !== 0 && t.links.length === 0) ? sProd(t) : 0;
      const enemyR = growth + sInEnemy(t.id);
      let net = sIn1(t.id) - enemyR;
      const cands = mine.filter(s => free(s) && !busy(s) && s.links.indexOf(t.id) < 0 && !blocked(s, t))
        .sort((a, b) => sProd(b) / (b.links.length + 1) - sProd(a) / (a.links.length + 1));
      let used = 0;
      for (const s of cands) {
        if (used >= 3 || net > 0.5) break;
        net += sProd(s) / (s.links.length + 1); used++;
      }
      return { net, cands, enemyR };
    };

    // 1. cut hopeless lines (enemy edge that stays net-negative even with reinforcements)
    for (const s of mine) {
      for (let i = s.links.length - 1; i >= 0; i--) {
        const d = G.towers[s.links[i]];
        if (d.owner >= 2 && d.level > 12 && stackNet(d).net < -0.15) {
          dropLink(s, i, false); ev('cut-hopeless', 'T' + s.id + '->T' + d.id); return;
        }
      }
    }

    // 2. defend: tower taking fire we are not matching
    let defWanted = false;
    for (const t of mine) {
      const enemyR = sInEnemy(t.id), myR = sIn1(t.id), deficit = enemyR - myR;
      if (deficit <= 0.15) continue;
      if (myR > 0 && deficit < 0.4) continue;                  // already being helped
      const urgency = deficit * 30 / (t.level + 6);
      if (urgency < 1.5 && !(th[t.id] >= 3 && t.level < 15)) continue;
      const srcs = mine.filter(s => s !== t && free(s) && !busy(s) && !s.links.includes(t.id) && !blocked(s, t));
      srcs.sort((a, b) => sProd(b) / (b.links.length + 1) - sProd(a) / (a.links.length + 1));
      if (srcs.length) { addLink(srcs[0], t.id, false); ev('defend', 'T' + srcs[0].id + '->T' + t.id, 'deficit ' + deficit.toFixed(2)); return; }
      defWanted = true;                                         // need a slot first
    }

    // 3. pick the best expansion / attack: stack sources while net rate stays positive
    let best = null;
    for (const t of G.towers) {
      if (t.owner === 1) continue;
      const an = stackNet(t);
      if (!an.cands.length) continue;
      if (sIn1(t.id) - an.enemyR > 0.5) continue;              // already winning: it finishes itself
      const net = an.net;
      if (net <= (t.owner === 0 ? 0.05 : 0.15)) continue;
      const s0 = an.cands[0];
      const dist = Math.hypot(t.x - s0.x, t.y - s0.y);
      const ttc = t.level / Math.max(net, 0.01) + dist / 80;   // seconds until we own it
      let sc;
      if (t.owner === 0) {                                     // gray: static, free troops
        sc = 120 - ttc * 1.5 - dist * 0.05;
        if (sInEnemy(t.id) > 0) sc -= 30;                      // contested race
      } else {                                                  // enemy: only if we out-produce it
        sc = 100 - ttc * 1.3 - dist * 0.04;
        if (sIn1(t.id) > 0) sc += 20;                          // already chipping it: finish
        if (t.level <= 6) sc += 15;                            // smell blood
        if (t.type === 'f') sc += 8;
      }
      if (sc <= 0) continue;
      sc += Math.random() * 6;
      if (!best || sc > best.sc) best = { s: s0, t, sc, net, ttc };
    }
    if (best) { addLink(best.s, best.t.id, false); ev('plan', 'T' + best.s.id + '->T' + best.t.id + '(' + best.t.owner + ' L' + best.t.level + ')', 'net ' + best.net.toFixed(2), 'ttc ' + best.ttc.toFixed(0) + 's'); return; }

    // 4. no plan and no free slot for a needed move: drop a line into my own
    //    giant unthreatened tower to free the slot for a concentrated attack
    if (defWanted || !mine.some(s => free(s) && !busy(s))) {
      for (const s of mine) {
        for (let i = 0; i < s.links.length; i++) {
          const d = G.towers[s.links[i]];
          if (d.owner === 1 && d.level >= 45 && !th[d.id]) {
            dropLink(s, i, false); ev('free-slot', 'T' + s.id + '->T' + d.id); return;
          }
        }
      }
    }

    // 5. nothing wins right now: let unlinked towers grow (do nothing)
    ev('noPlan');
  }

  function playMatch(diff, kind, seed) {
    start(diff, seed);
    const dcd = kind === 'random' ? DECIDE_RND : DECIDE;
    let next = 1 + Math.random() * 2;
    let report = 20;
    while (!over() && time() < CAP) {
      step();
      if (time() >= next) {
        if (kind === 'random') decideRandom(); else decideSensible();
        next = time() + dcd + (Math.random() * 0.4 - 0.2);
      }
      if (__log && time() >= report) {
        const by = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 }, lv = { 1: [], 2: [], 3: [], 4: [] };
        for (const t of G.towers) { by[t.owner]++; if (t.owner) lv[t.owner].push(t.level + (t.links.length ? 'L' + t.links.length : '')); }
        ev('state', 'counts ' + JSON.stringify(by), 'lv ' + JSON.stringify(lv), 'troops ' + G.troops.length);
        report += 20;
      }
    }
    const s = summary();
    const win = s.mine > 0 && s.foes === 0;
    const loss = s.mine === 0;
    if (__log) ev('END', win ? 'WIN' : loss ? 'LOSS' : 'DRAW', JSON.stringify(s));
    return { win, loss, draw: !win && !loss, time: Math.round(time()), caps: s.caps, seed, log: __log };
  }
  return { playMatch };
})();
`
}
