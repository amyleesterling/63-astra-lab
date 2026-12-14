#!/usr/bin/env python3
"""Exact predictions for the delayed-copy task. Only Python's standard library.

python3 verify.py
python3 verify.py --p 9/10 --steps 48 --burn 0 --initial 0 --all
"""
import argparse
from fractions import Fraction as F
from itertools import product

HALF = F(1, 2)
STATES = tuple(product(range(2), repeat=3))
IDS = range(len(STATES))
TABLES = range(16)
READOUTS = range(4)
WINNING_FAMILY = {1, 2, 7, 11}


def update(f, m, x):
    return (f >> (2*m + x)) & 1


def predict(g, m):
    return (g >> m) & 1


def initial(mu):
    # Hidden environment state contains the next two foods for bookkeeping.
    # The only argument of the agent's readout is m.
    return [(mu if m else 1-mu)/4 for a, b, m in STATES]


def transition(p, f):
    """Matrix on (X[t], X[t+1], m[t]), with row-vector distributions."""
    mat = [[F(0)]*8 for _ in IDS]
    for i, (a, b, m) in enumerate(STATES):
        next_m = update(f, m, a)
        for new, prob in [(a, p), (1-a, 1-p)]:
            mat[i][4*b + 2*new + next_m] += prob
    return mat


def solve(rows, rhs):
    """Solve a nonsingular square system in exact arithmetic."""
    n = len(rows)
    aug = [list(row) + [r] for row, r in zip(rows, rhs)]
    for j in range(n):
        pivot = next(k for k in range(j, n) if aug[k][j])
        aug[j], aug[pivot] = aug[pivot], aug[j]
        v = aug[j][j]
        aug[j] = [x/v for x in aug[j]]
        for k in range(n):
            if k != j and aug[k][j]:
                v = aug[k][j]
                aug[k] = [x-v*y for x, y in zip(aug[k], aug[j])]
    return [row[-1] for row in aug]


def closed_classes(mat):
    reach = [{i} | {j for j in IDS if mat[i][j]} for i in IDS]
    for k in IDS:
        for i in IDS:
            if k in reach[i]:
                reach[i] |= reach[k]
    return sorted({tuple(sorted(r)) for r in reach if all(reach[j] == r for j in r)})


def advance(v, mat):
    return [sum(v[i]*mat[i][j] for i in IDS if mat[i][j]) for j in IDS]


def time_average(v, mat):
    """Cesàro limit. Mix stationary laws by their actual absorption probabilities."""
    closed = closed_classes(mat)
    transient = sorted(set(IDS).difference(*closed))
    out = [F(0)]*8
    for group in closed:
        eq = [[mat[i][j]-int(i == j) for i in group] for j in group[:-1]]
        law = solve(eq + [[F(1)]*len(group)], [F(0)]*(len(group)-1)+[F(1)])
        eq = [[int(i == j)-mat[i][j] for j in transient] for i in transient]
        hit = solve(eq, [sum(mat[i][j] for j in group) for i in transient])
        prob = sum(v[i] for i in group) + sum(v[i]*h for i, h in zip(transient, hit))
        for i, wt in zip(group, law):
            out[i] += prob*wt
    assert sum(out) == 1 and min(out) >= 0 and advance(out, mat) == out
    return out


def sample_average(v, mat, burn, steps):
    total = [F(0)]*8
    for t in range(burn + steps):
        if t >= burn:
            total = [a+b for a, b in zip(total, v)]
        v = advance(v, mat)
    return [x/steps for x in total]


def score(v, g):
    return sum(q for q, (a, b, m) in zip(v, STATES) if predict(g, m) == a)


def scores(p, mu=F(0), steps=None, burn=0):
    if not (0 <= p <= 1 and 0 <= mu <= 1 and burn >= 0 and (steps is None or steps > 0)):
        raise ValueError('Invalid probability, burn-in or score window')
    p, mu = F(p), F(mu)
    result = {}
    for f in TABLES:
        mat = transition(p, f)
        v = initial(mu)
        law = time_average(v, mat) if steps is None else sample_average(v, mat, burn, steps)
        for g in READOUTS:
            result[f, g] = score(law, g)
    return result


def best(table):
    value = max(table.values())
    return value, sorted(pair for pair in table if table[pair] == value)


def formula(p):
    if not 0 < p < 1:
        raise ValueError('The interior result requires 0 < p < 1')
    return HALF + abs(p - HALF)/(2*(1+p))


def gate2_at(t, p, mu):
    """Accuracy at decision t, gate 2, identity readout. t=0 is the first bet."""
    if t < 2:
        return HALF
    bracket = (1-(-p)**(t-1))/(1+p) - mu*(-p)**(t-2)
    return HALF + (1-2*p)*bracket/4


def direct_cycles(p, mu):
    """Independent endpoint check. Follow all eight deterministic trajectories."""
    result = {}
    for f, g in product(TABLES, READOUTS):
        acc = F(0)
        for start, weight in zip(STATES, initial(mu)):
            seen, tally = {}, []
            state = start
            while state not in seen:
                seen[state] = len(tally)
                a, b, m = state
                tally.append(int(predict(g, m) == a))
                state = (b, a if p == 1 else 1-a, update(f, m, a))
            cycle = tally[seen[state]:]
            acc += weight*F(sum(cycle), len(cycle))
        result[f, g] = acc
    return result


def direct_sequences(p, mu, steps, burn):
    """Independent short-window check by enumerating food sequences."""
    n = steps + burn
    assert n >= 2
    totals = dict.fromkeys(product(TABLES, READOUTS), F(0))
    for xs in product(range(2), repeat=n):
        mass = F(1, 4)
        for i in range(2, n):
            mass *= p if xs[i] == xs[i-2] else 1-p
        for m0, init_mass in [(0, 1-mu), (1, mu)]:
            w = mass*init_mass/steps
            if not w:
                continue
            for f in TABLES:
                m = m0
                hits = [0]*4
                for t, x in enumerate(xs):
                    if t >= burn:
                        for g in READOUTS:
                            hits[g] += int(predict(g, m) == x)
                    m = update(f, m, x)
                for g in READOUTS:
                    totals[f, g] += w*hits[g]
    return totals


def check():
    for p in (F(0), F(1,100), F(1,10), F(1,3), HALF, F(3,4), F(9,10), F(99,100), F(1)):
        for mu in (F(0), HALF, F(1)):
            table = scores(p, mu)
            assert len(table) == 64
            if p in (0, 1):
                assert table == direct_cycles(p, mu)
            else:
                for (f, g), value in table.items():
                    sign = (1 if f in (2, 11) else -1) if f in WINNING_FAMILY else 0
                    sign *= (0, -1, 1, 0)[g]
                    assert value == HALF + sign*(1-2*p)/(4*(1+p))
                assert best(table)[0] == formula(p)
                assert len(best(table)[1]) == (64 if p == HALF else 4)
            if p == 0 or (p == 1 and mu != HALF):
                assert best(table)[0] == F(3,4)
            if p == 1 and mu == HALF:
                assert best(table)[0] == F(5,8)
            v, mat = initial(mu), transition(p, 2)
            for t in range(23):
                assert score(v, 2) == gate2_at(t, p, mu)
                v = advance(v, mat)
    for p in (F(0), F(1,10), HALF, F(9,10), F(1)):
        for mu in (F(0), F(1,3), F(1)):
            assert direct_sequences(p, mu, 4, 2) == scores(p, mu, 4, 2)
    print('Passed: all 64 circuits, stationary laws, endpoint cycles, and transient checks.')


def report(label, table, show_all):
    val, winners = best(table)
    print(f'{label} best {float(val):.9%}  ', end='')
    print('all 64 tied' if len(winners) == 64 else f'(update,readout) {winners}')
    if show_all:
        print('  f     g=0          g=1          g=2          g=3')
        for f in TABLES:
            print(f'{f:3d}', *[f'{float(table[f,g]):12.8f}' for g in READOUTS])


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--p', type=F, default=None, help='copy probability as a decimal or a fraction')
    cli.add_argument('--initial', type=F, default=F(0), help='probability of initial state 1')
    cli.add_argument('--burn', type=int, default=0, help='unscored observations before finite test')
    cli.add_argument('--steps', type=int, default=128, help='number of scored decisions')
    cli.add_argument('--all', action='store_true', help='print all 64 gate scores')
    args = cli.parse_args()
    if not (0 <= args.initial <= 1 and (args.p is None or 0 <= args.p <= 1)
            and args.steps > 0 and args.burn >= 0):
        cli.error('Probabilities must be in [0,1], steps positive and burn-in nonnegative.')
    if not __debug__:
        cli.error('Run without -O so verification assertions are checked.')
    check()
    for p in ([args.p] if args.p is not None else [F(1,10), HALF, F(9,10)]):
        print(f'\np={p}, P(m0=1)={args.initial}, burn={args.burn}, steps={args.steps}')
        print(f'Zero bits {float(HALF):.3%}, two bits after two observations {float(max(p,1-p)):.3%}')
        report('One bit, long-run', scores(p, args.initial), args.all)
        report('One bit, finite', scores(p, args.initial, args.steps, args.burn), args.all)


if __name__ == '__main__':
    main()
