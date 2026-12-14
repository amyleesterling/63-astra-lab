/* Standalone replay for The First Tomorrow. A zero-based world ID determines all
   three random streams. No simulation output or network access is required. */
function replayWorld(id) {
  'use strict';
  if (!Number.isInteger(id) || id < 0 || id >= 1000000)
    throw new RangeError('A world ID must be an integer between 0 and 999999.');

  const col = Math.floor(id / 100) % 125;
  const row = Math.floor(id / 12500);
  const threshold = Math.floor((4 + 8 * col) * 4294967296 / 1000);
  const cost = row * .0035;

  // Integer hash and xoshiro128**. Math.imul provides exact low 32 bits.
  function mix(a) {
    a = Math.imul(a ^ (a >>> 16), 0x7feb352d);
    a = Math.imul(a ^ (a >>> 15), 0x846ca68b);
    return a ^ (a >>> 16);
  }
  function rng(seed) {
    let a = mix(seed + 0x9e3779b9), b = mix(seed + 0x3c6ef372),
        c = mix(seed + 0xdaa66d2b), d = mix(seed + 0x78dde6e4);
    return function word() {
      const v = Math.imul(b, 5), t = b << 9;
      const result = Math.imul((v << 7) | (v >>> 25), 9);
      c ^= a; d ^= b; b ^= c; a ^= d; c ^= t;
      d = (d << 11) | (d >>> 21);
      return result >>> 0;
    };
  }
  // Multiplying two uint32s directly can silently round across a boundary.
  // Split the product in halves to get the exact high word.
  function pick(word, n) {
    return Math.floor(((word >>> 16) * n + Math.floor((word & 65535) * n / 65536)) / 65536);
  }
  const train = rng(id * 3 + 1), test = rng(id * 3 + 2), breed = rng(id * 3 + 3);
  const stream = new Uint8Array(6146);
  stream[0] = train() >>> 31;
  stream[1] = train() >>> 31;
  for (let i = 2; i < stream.length; ++i)
    stream[i] = stream[i - 2] ^ (train() >= threshold);

  // Initial switch is off. The low four bits encode the update rule, the next
  // two encode the guess, and the high bit controls memory and its cost.
  let parents = new Uint8Array(48), children = new Uint8Array(48);
  const timeline = [0], weights = new Uint32Array(128), cumulative = new Uint32Array(48);
  for (let k = 0; k < 48; ++k) parents[k] = breed() & 63;
  for (let g = 0; g < 48; ++g) {
    const first = 2 + g * 128;
    // Evaluate each distinct behavior directly on individual observations.
    // A disabled switch has just two possible guesses. Genotypes still breed
    // individually, including all of their currently silent alleles.
    weights.fill(0);
    let total = 0;
    for (let k = 0; k < 48; ++k) {
      const v = parents[k], key = v < 64 ? (v & 16) : v;
      if (!weights[key]) {
        let hits = 0;
        if (v < 64) {
          const guess = (v >>> 4) & 1;
          for (let i = first; i < first + 128; ++i) hits += +(guess === stream[i]);
        } else {
          let bit = 0;
          for (let i = first; i < first + 128; ++i) {
            const x = stream[i];
            hits += +(((v >>> (4 + bit)) & 1) === x);
            bit = (v >>> (2 * bit + x)) & 1;
          }
        }
        weights[key] = Math.round(1024 * 2 ** (8 * (hits / 128 - (v < 64 ? 0 : cost))));
      }
      total += weights[key];
      cumulative[k] = total;
    }
    let active = 0;
    for (let k = 0; k < 48; ++k) {
      const ticket = pick(breed(), total);
      let p = 0;
      while (ticket >= cumulative[p]) ++p;
      let v = parents[p];
      if ((breed() & 7) === 0) v ^= 1 << pick(breed(), 7);
      children[k] = v;
      active += v >>> 6;
    }
    timeline.push(active);
    const tmp = parents; parents = children; children = tmp;
  }

  const counts = new Uint8Array(128);
  for (const v of parents) ++counts[v];
  let genome = parents[0];
  for (const v of parents) if (counts[v] > counts[genome]) genome = v;

  // A new ocean. State at frame zero already includes 128 warm-up events.
  let oldest = test() >>> 31, latest = test() >>> 31;
  let bit = 0, hits = 0, base = 0, oracle = 0;
  const blank = (genome >>> 4) & 1, frames = [];
  for (let t = -128; t < 512; ++t) {
    const guess = (genome >>> (4 + bit)) & 1;
    const expert = oldest ^ (col < 62);
    const x = oldest ^ (test() >= threshold);
    if (t >= 0) {
      frames.push({x, guess, bit, blank, expert});
      hits += +(x === guess);
      base += +(x === blank);
      oracle += +(x === expert);
    }
    bit = genome < 64 ? 0 : (genome >>> (2 * bit + x)) & 1;
    oldest = latest; latest = x;
  }
  return {id, genome, onCount: timeline[48], hits, base, oracle, timeline, frames};
}
