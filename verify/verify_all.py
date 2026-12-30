"""
Golden-answer verification for the MAG handoff.
Every exercise / worked example whose answer appears in the handoff is recomputed here with sympy.
Run:  python3 verify_all.py      → prints PASS/FAIL per item and a summary. Exit code 1 on any failure.
Claude Code should port this file into the repo (e.g. /verify/verify_all.py) and run it in CI.
"""
import sys
from sympy import (Integer, symbols, Rational as R, sqrt, simplify, expand, factor, diff, integrate, limit, oo,
                   solve, Eq, exp, log, sin, cos, Matrix, eye, nsimplify, N, Abs, Interval, Union,
                   solveset, S, apart, Sum, together, cancel, E, pi, reduce_inequalities)

x, y, z, t, q, h, p, L, K, a, b, k, u, lam = symbols('x y z t q h p L K a b k u lambda', real=True)
qa, qb, q1, q2 = symbols('q_A q_B q_1 q_2', real=True)
results = []

def check(item_id, got, expected, note=''):
    ok = False
    try:
        ok = bool(got == expected)                      # sets, oo, exact matches
    except Exception:
        ok = False
    if not ok:
        try:
            ok = simplify(got - expected) == 0
        except Exception:
            ok = False
    if not ok:
        try:                                            # rounded decimals quoted in the handoff (4 sig. decimals)
            g, e = float(N(got)), float(N(expected))
            ok = abs(g - e) <= 1e-4 * max(1.0, abs(e))
        except Exception:
            pass
    results.append((item_id, ok, got, expected, note))

def check_true(item_id, cond, note=''):
    results.append((item_id, bool(cond), cond, True, note))

# ───────────────────────── TEMA 1 · Números reales / álgebra ─────────────────────────
check('E1.1', simplify((x**3*y**-2)**2 * x**-4*y**5), x**2*y)
check('E1.2', sqrt(50) - 2*sqrt(8) + sqrt(18), 4*sqrt(2))
check('E1.3a', factor(2*x**3 - 8*x), 2*x*(x-2)*(x+2))
check('E1.3b', expand((2*x-1)*(3*x+2)), 6*x**2 + x - 2)
check('E1.4', simplify(((x**2-9)/(x**2+5*x+6)) / ((x-3)/(x+2))), 1)
check('E1.5', solve(Eq((x+1)/3 - (x-2)/4, 2), x)[0], 14)
check('E1.6', set(solve(3*x**2 - 5*x - 2, x)), {2, R(-1, 3)})
check('E1.7a', solve(Eq(49*q - 31*q - 7200, 1800), q)[0], 500)
check('E1.7b', solve(Eq(18*q - 7200, 0), q)[0], 400)
check_true('E1.8', solveset(5 - 3*(x-1) <= 2*x - 7, x, S.Reals) == Interval(3, oo), 'x >= 3')
check_true('E1.9', solveset(Abs(2*x-5) < 3, x, S.Reals) == Interval.open(1, 4))
check('E1.10', sum(2*kk+1 for kk in range(1, 6)), 35)

# ───────────────────────── TEMA 2 · Funciones (+ propuestos cap. 3–4) ─────────────────────────
check_true('E2.1', solveset(x - 2 >= 0, x, S.Reals) == Interval(2, oo), 'x>=2 and x!=5')
f = 2*x**2 - 3*x
check('E2.2', simplify((f.subs(x, x+h) - f)/h), 4*x + 2*h - 3)
check('E2.3', 15 + R(6, 10)*(35-20), 24)
d = lambda v: v - 10; vat = lambda v: R(121, 100)*v
check('E2.4a', vat(d(100)), R(1089, 10))   # 108.90
check('E2.4b', d(vat(100)), 111)
finv = solve(Eq(y, (3*x-2)/5), x)[0]
check('E2.5', finv, (5*y+2)/3)
check('E2.6a', (x**4 - 3*x**2 + 1).subs(x, -x), x**4 - 3*x**2 + 1)
check('E2.6b', (x**3 - 4*x).subs(x, -x), -(x**3 - 4*x))
check_true('E2.6c', simplify((x**2 + x).subs(x, -x) - (x**2 + x)) != 0 and simplify((x**2 + x).subs(x, -x) + (x**2 + x)) != 0)
check('E2.7', set(solve(-x**2 + 14*x - 40, x)), {4, 10})
m_ = R(4100-2600, 250-100); b_ = 2600 - m_*100
check('E2.8', m_*q + b_, 10*q + 1600)
r = 120*q - 2*q**2
check('E2.9', (solve(diff(r, q), q)[0], r.subs(q, 30)), (30, 1800)) if False else check('E2.9', r.subs(q, 30), 1800)
check('E2.9v', R(-120, 2*(-2)), 30)                       # vertex q = -b/2a
qe = solve(Eq(100 - R(1, 2)*q, 20 + R(3, 2)*q), q)[0]
check('E2.10a', (qe, 100 - qe/2), (40, 80)) if False else check('E2.10a', qe, 40)
check('E2.10b', 100 - qe/2, 80)
qt = solve(Eq(100 - R(1, 2)*q, 28 + R(3, 2)*q), q)[0]
check('E2.10c', qt, 36); check('E2.10d', 100 - qt/2, 82)
check('E2.11a', N(5000*R(104, 100)**10, 8), 7401.2214)
check('E2.11b', N(5000*exp(R(4, 10)), 8), 7459.1235)
check('E2.11c', N(log(2)/log(R(104, 100)), 6), 17.6730)

# ───────────────────────── TEMA 3 · Límites y continuidad ─────────────────────────
check('E3.1', limit((x**2 - 2*x - 3)/(x - 3), x, 3), 4)
check('E3.2', limit((x**2 + 5*x + 6)/(x**2 - 4), x, -2), R(-1, 4))
check('E3.3a', limit((5*x**2 - 3*x)/(2*x**2 + 7), x, oo), R(5, 2))
check('E3.3b', limit((4*x + 1)/(x**3 - 2), x, oo), 0)
check('E3.3c', limit(x**3/(100*x**2 + 1), x, oo), oo)
check('E3.4a', limit(2*x + 1, x, 3, '-'), 7); check('E3.4b', limit(x**2 - 1, x, 3, '+'), 8)
check('E3.5a', limit(3/(x - 2), x, 2, '+'), oo); check('E3.5b', limit(3/(x - 2), x, 2, '-'), -oo)
check('E3.6', limit((x - 1)/(x**2 - 3*x + 2), x, 1), -1)
check('E3.7', solve(Eq(R(12, 100)*200, a + R(9, 100)*200), a)[0], 6)
check_true('E3.8a', solveset(x**2 - x - 12 > 0, x, S.Reals) == Union(Interval.open(-oo, -3), Interval.open(4, oo)))
check_true('E3.8b', solveset((x + 1)/(x - 3) <= 0, x, S.Reals) == Interval.Ropen(-1, 3))
check('E3.9', limit((60*t + 2)/(t + 4), t, oo), 60)
g = 3*x**2 - x
check('E3.10', limit((g.subs(x, x+h) - g)/h, h, 0), 6*x - 1)

# ───────────────────────── TEMA 4 · Diferenciación (+ propuestos cap. 12) ─────────────────────────
y41 = 4*x**5 - 3*x**2 + 7*x - 9
check('E4.1a', diff(y41, x), 20*x**4 - 6*x + 7); check('E4.1b', diff(y41, x).subs(x, 1), 21)
check('E4.2', diff(6*sqrt(x) - 4/x**2, x), 3/sqrt(x) + 8/x**3)
f43 = x**3 - 2*x + 1
check('E4.3', f43.subs(x, 2) + diff(f43, x).subs(x, 2)*(x - 2), 10*x - 15)
check('E4.4', diff((2*x + 1)*(x**2 - 3*x), x), 6*x**2 - 10*x - 3)
check('E4.5', diff((3*x - 1)/(x + 2), x), 7/(x + 2)**2)
check('E4.6a', diff((x**2 + 1)**5, x), 10*x*(x**2 + 1)**4)
check('E4.6b', diff(sqrt(3*x**2 + 4), x), 3*x/sqrt(3*x**2 + 4))
c47 = R(1, 100)*q**3 - R(6, 10)*q**2 + 25*q + 800
check('E4.7', diff(c47, q).subs(q, 30), 16)
r48 = 400*q/(q + 4)
check('E4.8a', diff(r48, q), 1600/(q + 4)**2); check('E4.8b', diff(r48, q).subs(q, 16), 4)
check('E4.9', c47.subs(q, 31) - c47.subs(q, 30), R(1631, 100))   # exact 16.31 vs dy ≈ 16
y410 = 2*x**2 + 3*x
check('E4.10', diff(y410, x).subs(x, 3)/y410.subs(x, 3), R(5, 9))  # 0.556 → 55.6 %
check('E4.11a', diff(x**2*log(x), x), 2*x*log(x) + x)
check('E4.11b', diff(exp(3*x**2), x), 6*x*exp(3*x**2))
check('E4.11c', diff(log((x**2 + 1)**3), x), 6*x/(x**2 + 1))
qd = 500 - 2*p
eta = (p/qd)*diff(qd, p)
check('E4.12a', eta.subs(p, 100), R(-2, 3))
check('E4.12b', solve(Eq(eta, -1), p)[0], 125)
check('E4.12c', solve(diff(p*qd, p), p)[0], 125)
yi = symbols('yi');
check('E4.13', (-x/y).subs({x: 3, y: 4}), R(-3, 4))
f414 = x**4 - 2*x**3
check('E4.14a', diff(f414, x, 2), 12*x**2 - 12*x); check('E4.14b', diff(f414, x, 3), 24*x - 12)

# ───────────────────────── TEMA 5 · Optimización (+ propuesto 13.5) ─────────────────────────
f51 = x**3 - 6*x**2 + 9*x + 1
check('E5.1a', set(solve(diff(f51, x), x)), {1, 3}); check('E5.1b', f51.subs(x, 1), 5); check('E5.1c', f51.subs(x, 3), 1)
f52 = 2*x**3 + 3*x**2 - 12*x
check('E5.2a', set(solve(diff(f52, x), x)), {-2, 1})
check('E5.2b', diff(f52, x, 2).subs(x, -2), -18); check('E5.2c', f52.subs(x, -2), 20)
check('E5.2d', diff(f52, x, 2).subs(x, 1), 18); check('E5.2e', f52.subs(x, 1), -7)
f53 = x**4 - 4*x**3
check('E5.3a', set(solve(diff(f53, x), x)), {0, 3}); check('E5.3b', diff(f53, x, 2).subs(x, 3), 36)
check('E5.3c', f53.subs(x, 3), -27); check('E5.3d', diff(f53, x, 2).subs(x, 0), 0)
check_true('E5.3e', diff(f53, x).subs(x, -0.5) < 0 and diff(f53, x).subs(x, 0.5) < 0, 'no sign change at 0')
check('E5.3f', set(solve(diff(f53, x, 2), x)), {0, 2}); check('E5.3g', f53.subs(x, 2), -16)
f54 = x**3 - 12*x
vals = {xx: f54.subs(x, xx) for xx in (-3, -2, 2, 5)}
check('E5.4a', vals[5], 65); check('E5.4b', vals[2], -16); check('E5.4c', vals[-2], 16); check('E5.4d', vals[-3], 9)
y55 = x**3 - 9*x**2 + 24*x
check('E5.5a', solve(diff(y55, x, 2), x)[0], 3); check('E5.5b', y55.subs(x, 3), 18)
A56 = x*(600 - 2*x)/3
check('E5.6a', solve(diff(A56, x), x)[0], 150); check('E5.6b', A56.subs(x, 150), 15000)
check('E5.6c', (600 - 2*150)/3, 100)
r57 = (50 - 2*x)*(800 + 40*x)
check('E5.7a', solve(diff(r57, x), x)[0], R(5, 2)); check('E5.7b', r57.subs(x, R(5, 2)), 40500)
check('E5.7c', r57.subs(x, 0), 40000); check('E5.7d', r57.subs(x, 25), 0)
c58 = R(1, 2)*q**2 + 20*q + 1250; cbar = c58/q
check('E5.8a', [s for s in solve(diff(cbar, q), q) if s > 0][0], 50); check('E5.8b', cbar.subs(q, 50), 70)
check('E5.8c', diff(c58, q).subs(q, 50), 70)          # CMg = c̄ at the minimum (otra vía)
B59 = (180 - 3*q)*q - (q**2 + 20*q + 300)
check('E5.9a', solve(diff(B59, q), q)[0], 20); check('E5.9b', 180 - 3*20, 120); check('E5.9c', B59.subs(q, 20), 1300)
check('E5.9d', solve(Eq(diff((180 - 3*q)*q, q), diff(q**2 + 20*q + 300, q)), q)[0], 20)
C510 = 3*q + 1080000/q
check('E5.10a', [s for s in solve(diff(C510, q), q) if s > 0][0], 600); check('E5.10b', C510.subs(q, 600), 3600)
check('E5.10c', sqrt(2*90*12000/6), 600)
f511 = (2*x**2 + 1)/(x**2 - 4)
check('E5.11a', limit(f511, x, oo), 2); check('E5.11b', set(solve(x**2 - 4, x)), {-2, 2})
check('E5.11c', limit((x**2 + 1)/x - x, x, oo), 0)

# ───────────────────────── TEMA 6 · Integrales (+ propuestos cap. 15) ─────────────────────────
def antider(expr, expected, var=x):
    return simplify(diff(expected, var) - expr) == 0
check_true('E6.1', antider(6*x**2 - 4*x + 5, 2*x**3 - 2*x**2 + 5*x))
check_true('E6.2', antider(3/x + 2*exp(x) - sqrt(x), 3*log(x) + 2*exp(x) - R(2, 3)*x**R(3, 2)))
c63 = integrate(R(6, 10)*q + 12, q) + 500
check('E6.3a', c63, R(3, 10)*q**2 + 12*q + 500); check('E6.3b', c63.subs(q, 40), 1460)
r64 = integrate(300 - 4*q, q)
check('E6.4', simplify(r64/q), 300 - 2*q)
check_true('E6.5', antider(6*x*(3*x**2 + 1)**4, (3*x**2 + 1)**5/5))
check_true('E6.6a', antider(x*exp(x**2), exp(x**2)/2))
check_true('E6.6b', antider((2*x + 3)/(x**2 + 3*x + 7), log(x**2 + 3*x + 7)))
check('E6.7a', apart((x**2 + 4*x + 5)/(x + 2), x), x + 2 + 1/(x + 2))
check_true('E6.7b', antider((x**2 + 4*x + 5)/(x + 2), x**2/2 + 2*x + log(x + 2)))
check('E6.8', integrate(3*x**2 - 2*x, (x, 1, 3)), 18)
check('E6.9', integrate(x/(x**2 + 1), (x, 0, 2)), log(5)/2)
check('E6.10a', integrate(x**2 - 4, (x, 0, 3)), -3)                     # naive (wrong) value
check('E6.10b', -integrate(x**2 - 4, (x, 0, 2)) + integrate(x**2 - 4, (x, 2, 3)), R(23, 3))
check('E6.11', integrate(2*x - x**2, (x, 0, 2)), R(4, 3))
q0 = solve(Eq(90 - 2*q, 10 + 3*q), q)[0]; p0 = 90 - 2*q0
check('E6.12a', (q0, p0), (16, 58)) if False else check('E6.12a', q0, 16)
check('E6.12b', integrate(90 - 2*q, (q, 0, q0)) - p0*q0, 256)
check('E6.12c', p0*q0 - integrate(10 + 3*q, (q, 0, q0)), 384)
q0n = [s for s in solve(Eq(100 - q**2, 20 + 2*q), q) if s > 0][0]; p0n = 100 - q0n**2
check('E6.12d', q0n, 8); check('E6.12e', p0n, 36)
check('E6.12f', integrate(100 - q**2, (q, 0, 8)) - 36*8, R(1024, 3))
check('E6.12g', 36*8 - integrate(20 + 2*q, (q, 0, 8)), 64)
check('E6.13', N(integrate(2000*exp(R(5, 100)*t), (t, 2, 5)), 8), N(40000*(exp(R(1, 4)) - exp(R(1, 10))), 8))
vals614 = [2, 3, 5, 4, 6]
check('E6.14a', R(1, 2)*(vals614[0] + 2*sum(vals614[1:4]) + vals614[4]), 16)
check('E6.14b', R(1, 3)*(vals614[0] + 4*vals614[1] + 2*vals614[2] + 4*vals614[3] + vals614[4]), R(46, 3))
check_true('E6.15a', antider(x*exp(x), x*exp(x) - exp(x)))
check_true('E6.15b', antider(log(x), x*log(x) - x))
check_true('E6.15c', antider(x*log(x), x**2/2*log(x) - x**2/4))
check('E6.16a', apart((5*x + 1)/((x - 1)*(x + 2)), x), 2/(x - 1) + 3/(x + 2))
check_true('E6.16b', antider((x**2 + 3*x + 5)/(x + 1), x**2/2 + 2*x + 3*log(x + 1)))
check('E6.17', integrate(x/sqrt(1 + x**2), (x, 0, sqrt(3))), 1)

# ───────────────────────── TEMA 7 · Funciones de varias variables (propuesto, cap. 17) ─────────────────────────
X, Y = symbols('x y', real=True)
c71 = R(5, 100)*X**2 + 40*X + 60*Y + 3000
check('T7.EJ1a', c71.subs({X: 100, Y: 50}), 10500)
check('T7.EJ1b', diff(c71, X).subs(X, 100), 50); check('T7.EJ1c', diff(c71, Y), 60)
f72 = X**3*Y**2 - 4*X*Y + 2*Y**3
check('T7.EJ2a', diff(f72, X).subs({X: 1, Y: 2}), 4); check('T7.EJ2b', diff(f72, Y).subs({X: 1, Y: 2}), 24)
P73 = 20*L**R(3, 5)*K**R(2, 5)
check('T7.EJ3a', P73.subs({L: 32, K: 243}), 1440)
check('T7.EJ3b', diff(P73, L).subs({L: 32, K: 243}), 27)
check('T7.EJ3c', diff(P73, K).subs({L: 32, K: 243}), R(64, 27))
check('T7.EJ3d', 32*27 + 243*R(64, 27), 1440)                     # Euler: rendimientos constantes
pA, pB = symbols('p_A p_B', real=True)
check('T7.EJ4a', diff(200 - 3*pA + 2*pB, pB), 2); check('T7.EJ4b', diff(150 + pA - 4*pB, pA), 1)
f75 = 2*X**2 + Y**2 - 2*X*Y - 4*X + 2*Y + 5
crit = solve([diff(f75, X), diff(f75, Y)], [X, Y], dict=True)[0]
check('T7.EJ5a', (crit[X], crit[Y]) == (1, 0) and 1 or 0, 1)
D75 = diff(f75, X, 2)*diff(f75, Y, 2) - diff(f75, X, Y)**2
check('T7.EJ5b', D75, 4); check('T7.EJ5c', f75.subs({X: 1, Y: 0}), 3)
f76 = X**3 - 3*X + Y**2 - 4*Y
check('T7.EJ6a', f76.subs({X: 1, Y: 2}), -6); check('T7.EJ6b', f76.subs({X: -1, Y: 2}), -2)
check('T7.EJ6c', (diff(f76, X, 2)*diff(f76, Y, 2) - diff(f76, X, Y)**2).subs({X: -1}), -12)
B77 = 40*X + 50*Y - (X**2 + X*Y + Y**2)
s77 = solve([diff(B77, X), diff(B77, Y)], [X, Y], dict=True)[0]
check('T7.EJ7a', s77[X], 10); check('T7.EJ7b', s77[Y], 20); check('T7.EJ7c', B77.subs(s77), 700)
check('T7.EJ7d', diff(B77, X, 2)*diff(B77, Y, 2) - diff(B77, X, Y)**2, 3)
B78 = (120 - 2*qa)*qa + (90 - qb)*qb - 20*(qa + qb) - 500
s78 = solve([diff(B78, qa), diff(B78, qb)], [qa, qb], dict=True)[0]
check('T7.EJ8a', s78[qa], 25); check('T7.EJ8b', s78[qb], 35); check('T7.EJ8c', B78.subs(s78), 1975)
check('T7.EJ8d', 120 - 2*25, 70); check('T7.EJ8e', 90 - 35, 55)
Lg = q1**2 + 2*q2**2 + 100 - lam*(q1 + q2 - 300)
s79 = solve([diff(Lg, q1), diff(Lg, q2), diff(Lg, lam)], [q1, q2, lam], dict=True)[0]
check('T7.EJ9a', s79[q1], 200); check('T7.EJ9b', s79[q2], 100); check('T7.EJ9c', s79[lam], 400)
check('T7.EJ9d', (q1**2 + 2*q2**2 + 100).subs(s79), 60100)
Pp = 50*sqrt(L*K)
Lg2 = Pp - lam*(20*L + 80*K - 16000)
s710 = solve([diff(Lg2, L), diff(Lg2, K), diff(Lg2, lam)], [L, K, lam], dict=True)
s710 = [s for s in s710 if s[L] > 0][0]
check('T7.EJ10a', s710[L], 400); check('T7.EJ10b', s710[K], 100); check('T7.EJ10c', Pp.subs(s710), 10000)
check('T7.EJ10d', s710[lam], R(5, 8))
xs, ys = [1, 2, 3, 4, 5], [3, 5, 6, 8, 9]
n = len(xs); Sx = sum(xs); Sy = sum(ys); Sxy = sum(i*j for i, j in zip(xs, ys)); Sxx = sum(i*i for i in xs)
bb = R(n*Sxy - Sx*Sy, n*Sxx - Sx**2); aa = R(Sy, n) - bb*R(Sx, n)
check('T7.EJ11a', bb, R(3, 2)); check('T7.EJ11b', aa, R(17, 10)); check('T7.EJ11c', aa + bb*6, R(107, 10))
check('T7.EJ12', integrate(integrate(X + 2*Y, (Y, 0, 2)), (X, 0, 1)), 5)
tt = symbols('tt')
zt = (2*tt)**2*(tt + 1)
check('T7.EJ13', diff(zt, tt).subs(tt, 1), 20)
# practice T7
f_p1 = 3*X**2*Y - 2*X*Y**3 + 5
check('P7.1a', diff(f_p1, X).subs({X: 1, Y: -1}), -4); check('P7.1b', diff(f_p1, Y).subs({X: 1, Y: -1}), -3)
c_p2 = 1500 + 30*X + 45*Y + R(2, 100)*X*Y
check('P7.2a', diff(c_p2, X).subs({X: 200, Y: 300}), 36); check('P7.2b', diff(c_p2, Y).subs({X: 200, Y: 300}), 49)
P_p3 = 10*L**R(3, 4)*K**R(1, 4)
check('P7.3a', P_p3.subs({L: 16, K: 81}), 240); check('P7.3b', diff(P_p3, L).subs({L: 16, K: 81}), R(45, 4))
check('P7.3c', diff(P_p3, K).subs({L: 16, K: 81}), R(20, 27))
f_p4 = X**2 + Y**2 - X*Y - 3*X
s_p4 = solve([diff(f_p4, X), diff(f_p4, Y)], [X, Y], dict=True)[0]
check('P7.4a', s_p4[X], 2); check('P7.4b', s_p4[Y], 1); check('P7.4c', f_p4.subs(s_p4), -3)
f_p5 = X**3 - 12*X + Y**3 - 3*Y
check('P7.5a', f_p5.subs({X: 2, Y: 1}), -18); check('P7.5b', f_p5.subs({X: -2, Y: -1}), 18)
Dp5 = diff(f_p5, X, 2)*diff(f_p5, Y, 2) - diff(f_p5, X, Y)**2
check('P7.5c', Dp5.subs({X: 2, Y: -1}), -72); check('P7.5d', Dp5.subs({X: -2, Y: 1}), -72)
B_p6 = 30*X + 36*Y - X**2 - X*Y - 2*Y**2
s_p6 = solve([diff(B_p6, X), diff(B_p6, Y)], [X, Y], dict=True)[0]
check('P7.6a', s_p6[X], 12); check('P7.6b', s_p6[Y], 6); check('P7.6c', B_p6.subs(s_p6), 288)
s_p7 = solve([Y - 2*lam, X - 3*lam, 2*X + 3*Y - 120], [X, Y, lam], dict=True)[0]
check('P7.7a', s_p7[X], 30); check('P7.7b', s_p7[Y], 20); check('P7.7c', (X*Y).subs(s_p7), 600); check('P7.7d', s_p7[lam], 10)
s_p8 = solve([4*X - lam, 2*Y - lam, X + Y - 90], [X, Y, lam], dict=True)[0]
check('P7.8a', s_p8[X], 30); check('P7.8b', s_p8[Y], 60); check('P7.8c', (2*X**2 + Y**2).subs(s_p8), 5400); check('P7.8d', s_p8[lam], 120)
U = X**R(3, 10)*Y**R(7, 10)
s_p9 = solve([diff(U, X) - 3*lam, diff(U, Y) - 7*lam, 3*X + 7*Y - 1000], [X, Y, lam], dict=True)
s_p9 = [s for s in s_p9 if s[X] > 0][0]
check('P7.9a', s_p9[X], 100); check('P7.9b', s_p9[Y], 100); check('P7.9c', s_p9[lam], R(1, 10))
xs, ys = [2, 4, 6, 8], [4, 7, 8, 11]
n = len(xs); Sx = sum(xs); Sy = sum(ys); Sxy = sum(i*j for i, j in zip(xs, ys)); Sxx = sum(i*i for i in xs)
bb = R(n*Sxy - Sx*Sy, n*Sxx - Sx**2); aa = R(Sy, n) - bb*R(Sx, n)
check('P7.10a', bb, R(11, 10)); check('P7.10b', aa, 2)

# ───────────────────────── TEMA 8 · Sistemas matriciales (propuesto, cap. 6 + Arya 8–9) ─────────────────────────
Q = Matrix([[10, 6, 4]]); Rm = Matrix([[2, 6, 8], [3, 0, 5], [1, 1, 2]]); Cv = Matrix([25, 15, 18])
check_true('T8.EJ1a', Q*Rm == Matrix([[42, 64, 118]]))
check('T8.EJ1b', (Q*Rm*Cv)[0], 4134)
check_true('T8.EJ1c', Rm*Cv == Matrix([284, 165, 76]))
A2 = Matrix([[1, 2], [3, 4]]); B2 = Matrix([[0, 1], [1, 0]])
check_true('T8.EJ2', A2*B2 == Matrix([[2, 1], [4, 3]]) and B2*A2 == Matrix([[3, 4], [1, 2]]))
sol3 = Matrix([[1, 1, 1], [2, -1, 1], [1, 2, -1]]).LUsolve(Matrix([6, 3, 2]))
check_true('T8.EJ3', sol3 == Matrix([1, 2, 3]))
sol4 = Matrix([[1, 2, 1], [2, 1, 1], [1, 1, 2]]).LUsolve(Matrix([80, 70, 70]))
check_true('T8.EJ4', sol4 == Matrix([15, 25, 15]))
M5 = Matrix([[1, 1, 1], [1, 2, 3], [2, 3, 4]])
check('T8.EJ5a', M5.det(), 0)
check('T8.EJ5b', Matrix([[1, 1, 1, 3], [1, 2, 3, 6], [2, 3, 4, 9]]).rank(), 2)
check('T8.EJ5c', Matrix([[1, 1, 1, 3], [1, 2, 3, 6], [2, 3, 4, 10]]).rank(), 3)
check('T8.EJ5d', Matrix([[1, 1, 1], [1, 2, 3], [2, 3, 5]]).det() != 0 and 1 or 0, 1)
tp = symbols('t')
check_true('T8.EJ5e', all(simplify(e) == 0 for e in (M5*Matrix([tp, 3 - 2*tp, tp]) - Matrix([3, 6, 9]))))
check('T8.EJ6a', Matrix([[2, 1, 3], [0, -1, 4], [1, 2, 0]]).det(), -9)
check('T8.EJ6b', Matrix([[3, 1], [1, 2]]).det(), 5)
A7 = Matrix([[2, 1], [5, 3]])
check_true('T8.EJ7a', A7.inv() == Matrix([[3, -1], [-5, 2]]))
check_true('T8.EJ7b', A7.inv()*Matrix([7, 18]) == Matrix([3, 1]))
A7b = Matrix([[1, 2, 3], [0, 1, 4], [5, 6, 0]])
check('T8.EJ7c', A7b.det(), 1)
check_true('T8.EJ7d', A7b.inv() == Matrix([[-24, 18, 5], [20, -15, -4], [-5, 4, 1]]))
check('T8.EJ7e', Matrix([[2, 1, 1], [1, 1, 0], [1, 0, 1]]).det(), 0)
Dm = Matrix([[3, -2], [1, 4]])
check('T8.EJ8a', Dm.det(), 14)
check('T8.EJ8b', Matrix([[4, -2], [6, 4]]).det()/14, 2); check('T8.EJ8c', Matrix([[3, 4], [1, 6]]).det()/14, 1)
Al = Matrix([[R(2, 10), R(3, 10)], [R(4, 10), R(1, 10)]])
Xl = (eye(2) - Al).inv()*Matrix([120, 90])
check_true('T8.EJ9', Xl == Matrix([225, 200]))
Ae = Matrix([[2, 0, 0], [0, 3, 4], [0, 4, -3]])
check_true('T8.EJ10a', set(Ae.eigenvals().keys()) == {2, 5, -5})
check_true('T8.EJ10b', Ae*Matrix([0, 2, 1]) == 5*Matrix([0, 2, 1]) and Ae*Matrix([0, 1, -2]) == -5*Matrix([0, 1, -2]))
check_true('T8.EJ10c', set(Matrix([[2, 1], [1, 2]]).eigenvals().keys()) == {1, 3})
# Intermediate arithmetic shown in the worked examples of T7 and T8 (ids *p)
check_true('T7.EJ1p', R(5, 100)*100**2 == 500 and 40*100 == 4000 and 60*50 == 3000 and 500 + 4000 + 3000 + 3000 == 10500)
check_true('T7.EJ3p', R(6, 10)*20 == 12 and Integer(243)**R(2, 5) == 9 and Integer(32)**R(2, 5) == 4 and Integer(32)**R(3, 5) == 8 and Integer(243)**R(3, 5) == 27 and R(4, 10)*20 == 8 and 32*27 == 864 and 243*R(64, 27) == 576 and 864 + 576 == 1440)
check_true('T7.EJ13p', (2*X*Y).subs({X: 2, Y: 2})*2 == 16 and (X**2).subs(X, 2)*1 == 4 and 16 + 4 == 20)
check_true('T7.EJ5p', expand(diff(f75, X).subs(Y, X - 1)) == 2*X - 2 and 4*2 - (-2)**2 == 4 and 2 - 4 + 5 == 3)
check_true('T7.EJ6p', 1 - 3 + 4 - 8 == -6 and -1 + 3 + 4 - 8 == -2)
check_true('T7.EJ7p', expand(diff(B77, Y).subs(Y, 40 - 2*X)) == 3*X - 30 and (-2)*(-2) - (-1)**2 == 3 and 40*10 + 50*20 == 1400 and 10**2 + 10*20 + 20**2 == 700)
check_true('T7.EJ8p', expand(diff(B78, qa)) == 100 - 4*qa and expand(diff(B78, qb)) == 70 - 2*qb and 70*25 == 1750 and 55*35 == 1925 and 20*60 == 1200)
check_true('T7.EJ9p', 2*200 == 400 and 200**2 == 40000 and 2*100**2 == 20000)
check_true('T7.EJ10p', 20*4*100 + 80*100 == 16000 and 160*100 == 16000 and 50*sqrt(400*100) == 10000 and 25*sqrt(100)/sqrt(400) == R(25, 2) and R(25, 2)/20 == R(5, 8))
check_true('T7.EJ11p', 5*108 == 540 and 15*31 == 465 and 5*55 == 275 and 15**2 == 225 and R(75, 50) == R(3, 2) and R(31, 5) - R(3, 2)*3 == R(17, 10))
check_true('T8.EJ4p', expand((X + 2*(X + 10) + (30 - X))) == 2*X + 50 and 15 + 10 == 25 and 30 - 15 == 15)
av = symbols('a')
check_true('T8.EJ5p', expand(Matrix([[1, 1, 1], [1, 2, 3], [2, 3, av]]).det() - (1*(2*av - 9) - 1*(av - 6) + 1*(3 - 4))) == 0 and expand(1*(2*av - 9) - 1*(av - 6) + 1*(3 - 4)) == av - 4)
check_true('T8.EJ6p', 2*(-1)*0 + 1*4*1 + 3*0*2 == 4 and 3*(-1)*1 + 2*4*2 + 1*0*0 == 13)
check_true('T8.EJ7p', 3*7 - 18 == 3 and -5*7 + 2*18 == 1)
GJ = Matrix([[1, 2, 3, 1, 0, 0], [0, 1, 4, 0, 1, 0], [5, 6, 0, 0, 0, 1]])
GJ[2, :] = GJ[2, :] - 5*GJ[0, :]; okA = list(GJ[2, :]) == [0, -4, -15, -5, 0, 1]
GJ[2, :] = GJ[2, :] + 4*GJ[1, :]; okB = list(GJ[2, :]) == [0, 0, 1, -5, 4, 1]
GJ[1, :] = GJ[1, :] - 4*GJ[2, :]; GJ[0, :] = GJ[0, :] - 3*GJ[2, :]; okC = list(GJ[1, :]) == [0, 1, 0, 20, -15, -4] and list(GJ[0, :]) == [1, 2, 0, 16, -12, -3]
GJ[0, :] = GJ[0, :] - 2*GJ[1, :]; okD = list(GJ[0, :]) == [1, 0, 0, -24, 18, 5]
check_true('T8.EJ7f', okA and okB and okC and okD)
check_true('T8.EJ8p', 3*4 - (-2)*1 == 14 and 4*4 - (-2)*6 == 28 and 16 + 12 == 28 and 3*6 - 4*1 == 14)
check_true('T8.EJ9p', R(8, 10)*R(9, 10) - R(3, 10)*R(4, 10) == R(6, 10) and R(9, 10)*120 + R(3, 10)*90 == 135 and R(4, 10)*120 + R(8, 10)*90 == 120 and R(135, 1)/R(6, 10) == 225 and R(120, 1)/R(6, 10) == 200)
# practice T8
Ap = Matrix([[1, -2], [3, 0]]); Bp = Matrix([[4, 1], [-1, 2]])
check_true('P8.1a', 2*Ap - Bp == Matrix([[-2, -5], [7, -2]]))
check_true('P8.1b', Ap*Bp == Matrix([[6, -3], [12, 3]]))
check_true('P8.2', (Ap*Bp).T == Bp.T*Ap.T)
M3 = Matrix([[2, 1, -1], [1, -1, 2], [3, 2, 1]])
check('P8.3a', M3.det(), -10)
check_true('P8.3b', M3.LUsolve(Matrix([3, 5, 10])) == Matrix([2, 1, 2]))
M4 = Matrix([[1, 2, -1], [2, 4, -2], [1, -1, 1]])
check('P8.4a', M4.rank(), 2); check('P8.4b', Matrix([[1, 2, -1, 4], [2, 4, -2, 8], [1, -1, 1, 1]]).rank(), 2)
check_true('P8.4c', all(simplify(e) == 0 for e in (M4*Matrix([2 - tp, 1 + 2*tp, 3*tp]) - Matrix([4, 8, 1]))))
check('P8.5', Matrix([[1, 1, 3], [2, 2, 7]]).rank() - Matrix([[1, 1], [2, 2]]).rank(), 1)
check('P8.6', Matrix([[1, 2, 1], [2, 1, 0], [1, -1, 2]]).det(), -9)
check_true('P8.7', Matrix([[4, 7], [2, 6]]).inv() == Matrix([[R(6, 10), R(-7, 10)], [R(-2, 10), R(4, 10)]]))
check('P8.8', Matrix([[3, 1, -1], [5, -1, 2], [10, 2, 1]]).det()/M3.det(), 2)
Ap9 = Matrix([[R(1, 10), R(4, 10)], [R(3, 10), R(2, 10)]])
check_true('P8.9', (eye(2) - Ap9).inv()*Matrix([60, 30]) == Matrix([100, 75]))
kk = symbols('k')
check('P8.10', Matrix([[kk, 1], [1, kk]]).det(), kk**2 - 1)

# ───────────────────────── /kit sample content (Phase 0) + secante-tangente explorable ─────────────────────────
fk = 5*X**2 - 3*X*Y + Y**4
check('KIT.P1a', diff(fk, X), 10*X - 3*Y); check('KIT.P1b', diff(fk, Y), -3*X + 4*Y**3)
pa, pb = symbols('p_a p_b', real=True)
check_true('KIT.P2', diff(50 - 2*pa + pb, pb) > 0 and diff(80 + 3*pa - pb, pa) > 0, 'competitivos')
check('KIT.EEE', diff(X**2*Y + Y**3, X), 2*X*Y)
check('KIT.R1', (r_ := 60*q - q**2/5).subs(q, 150), 4500); check('KIT.R2', solve(diff(r_, q), q)[0], 150)
# secante-tangente: f = x^2, P = (1,1); class x-values and the tangent y = 2x - 1
for xq, m in [(R(5, 2), R(7, 2)), (2, 3), (R(3, 2), R(5, 2)), (R(5, 4), R(9, 4)), (R(11, 10), R(21, 10)), (R(101, 100), R(201, 100))]:
    check(f'VIZ.secante.{float(xq)}', (xq**2 - 1)/(xq - 1), m)
check('VIZ.tangente', limit((x**2 - 1)/(x - 1), x, 1), 2)

# ───────────────────────── Lesson pages (src/lessons/t*.ts): practice, cases, «encuentra el error» ─────────────────────────
# T1
check('L1.1.p1', expand((2*x**2*y)**3), 8*x**6*y**3)
check('L1.1.p2', factor(x**2 - 7*x + 12), (x - 3)*(x - 4))
check('L1.1.p3', solve(Eq(2*x/3 + 1, x - 2), x), [9])
check('L1.1.caso', solve(Eq(R(5, 2)*q, 15000), q), [6000])
check('L1.2.p1', solveset(3*x - 5 > 7, x, S.Reals), Interval.open(4, oo))
check('L1.2.p3', sum(kk**2 for kk in range(1, 5)), 30)
check('L1.2.caso', solve(Eq(R(5, 2)*q - 15000, 5000), q), [8000])
# T2
check('L2.1.p2', (expand((2*x - 3)**2 + 1), expand(2*(x**2 + 1) - 3)), (4*x**2 - 12*x + 10, 2*x**2 - 1))
check('L2.1.p3', solve(Eq(4*y - 1, x), y)[0], (x + 1)/4)
check('L2.1.caso', solve(Eq(3000 - 20*p, 2000), p), [50])
check('L2.2.p2', (sorted(solve(x**2 - 5*x + 6, x)), 6), ([2, 3], 6))
check('L2.2.caso', (sorted(solve(-x**2 + 12*x - 20, x)), (-x**2 + 12*x - 20).subs(x, 0)), ([2, 10], -20))
check('L2.3.p1', (R(13 - 5, 6 - 2), 5 - 2*2), (2, 1))
check('L2.3.p2', (solve(diff(80*q - 2*q**2, q), q)[0], (80*q - 2*q**2).subs(q, 20)), (20, 800))
check('L2.3.p3', solve([x + y - 10, x - y - 2], [x, y]), {x: 6, y: 4})
check('L2.3.caso', R(30000000, 18000 - 12000), 5000)
check('L2.4.p1', 2000*R(105, 100)**3, R(231525, 100))
check('L2.4.p3', round(float(log(2)/log(R(106, 100))), 1), 11.9)
check('L2.4.caso', round(float(10000*exp(R(15, 100))), 2), 11618.34)
# T3
check('L3.1.p1', limit((x**2 - 16)/(x - 4), x, 4), 8)
check('L3.1.p2', limit((7*x**2 + 1)/(2*x**2 - x), x, oo), R(7, 2))
check('L3.1.p3', limit(2/(x - 1), x, 1, '+'), oo)
Dt = (90*t + 10)/(t + 2)
check('L3.1.caso', (Dt.subs(t, 0), limit(Dt, t, oo)), (5, 90))
check('L3.1.err', limit((4*x**2 - 1)/(8*x**2 + 3*x), x, oo), R(1, 2))
check('L3.2.p1', limit((x**2 - 1)/(x - 1), x, 1), 2)
check('L3.2.p2', solveset(x**2 - 5*x + 6 < 0, x, S.Reals), Interval.open(2, 3))
check('L3.2.p3', solve(Eq(2 + k, 3*2), k), [4])
check('L3.2.caso', (20*49, 18*50), (980, 900))
# T4
check('L4.1.p1', diff(3*x**4 - 5*x + 2, x).subs(x, 1), 7)
check('L4.1.p2', diff(8*x**R(1, 3) + 3/x, x), R(8, 3)*x**R(-2, 3) - 3*x**-2)
check('L4.1.p3', diff(x**2 + 3*x, x).subs(x, 1)*(x - 1) + 4, 5*x - 1)
check('L4.1.caso', diff(R(2, 1000)*q**2 + 6*q + 5000, q).subs(q, 1000), 10)
check('L4.1.err', diff(4/x**3, x), -12/x**4)
check('L4.2.p1', expand(diff((x**2 + 1)*(3*x - 2), x)), 9*x**2 - 4*x + 3)
check('L4.2.p2', diff(2*x/(x**2 + 1), x), (2 - 2*x**2)/(x**2 + 1)**2)
check('L4.2.p3', diff(50*q - R(1, 10)*q**2, q).subs(q, 100), 30)
check('L4.2.caso', (simplify(diff((2000 + 3*q)/q, q)), diff((2000 + 3*q)/q, q).subs(q, 500)), (-2000/q**2, R(-8, 1000)))
check('L4.3.e1', diff(1/(x**2 + 2), x), -2*x/(x**2 + 2)**2)
check('L4.3.p1', diff((3*x - 1)**4, x), 12*(3*x - 1)**3)
check('L4.3.p2', diff(sqrt(x**2 + 9), x).subs(x, 4), R(4, 5))
check('L4.3.p3', diff(x*(x + 1)**3, x), (x + 1)**2*(4*x + 1))
mm = symbols('m', positive=True)
check('L4.3.caso', diff(12*40*sqrt(mm), mm).subs(mm, 16), 60)
check('L4.4.p1', diff(x*exp(2*x), x), exp(2*x)*(1 + 2*x))
check('L4.4.p2', diff(log(3*x**2 + 1), x), 6*x/(3*x**2 + 1))
check('L4.4.p3', (p/(200 - 4*p)*(-4)).subs(p, 20), R(-2, 3))
check('L4.4.caso', ((1200 - 10*p).subs(p, 40), (p/(1200 - 10*p)*(-10)).subs(p, 40)), (800, R(-1, 2)))
# T5
f51 = x**3 - 12*x + 1
check('L5.1.p1', (sorted(solve(diff(f51, x), x)), f51.subs(x, -2), f51.subs(x, 2)), ([-2, 2], 17, -15))
f52 = x**2 - 8*x + 10
check('L5.1.p2', (max(f52.subs(x, v) for v in [0, 4, 6]), min(f52.subs(x, v) for v in [0, 4, 6]), f52.subs(x, 6)), (10, -6, -2))
f53 = x**4 - 24*x**2
check('L5.1.p3', (sorted(solve(diff(f53, x, 2), x)), f53.subs(x, 2), f53.subs(x, -2)), ([-2, 2], -80, -80))
B51 = -40*p**2 + 1000*p - 2000
check('L5.1.caso', (solve(diff(B51, p), p)[0], B51.subs(p, 8), B51.subs(p, R(25, 2)), B51.subs(p, 15)), (R(25, 2), 3440, 4250, 4000))
f5e = x**2 - 4*x + 5
check('L5.1.err', (f5e.subs(x, 2), f5e.subs(x, 1), f5e.subs(x, 4)), (1, 2, 5))
f54 = x**3 - 27*x + 4
check('L5.2.p1', (f54.subs(x, 3), f54.subs(x, -3), diff(f54, x, 2).subs(x, 3)), (-50, 58, 18))
A52 = x*(400 - 2*x)
check('L5.2.p2', (solve(diff(A52, x), x)[0], 400 - 2*100, A52.subs(x, 100)), (100, 200, 20000))
cb = q/2 + 8 + 200/q
check('L5.2.p3', ([s for s in solve(diff(cb, q), q) if s > 0][0], cb.subs(q, 20)), (20, 28))
C52 = 180000/q + q/2
check('L5.2.caso', ([s for s in solve(diff(C52, q), q) if s > 0][0], C52.subs(q, 600), R(3600, 600)), (600, 600, 6))
check('L5.3.p1', (solve(x + 1, x)[0], limit(3*x/(x + 1), x, oo), (3*x).subs(x, -1)), (-1, 3, -3))
check('L5.3.p2', (limit(12 + 3000/q, q, oo), limit(12 + 3000/q, q, 0, '+')), (12, oo))
# T6
check('L6.1.p1', integrate(4*x**3 - 6*x + 1, x), x**4 - 3*x**2 + x)
check('L6.1.p2', diff(2*log(Abs(x)) + exp(x), x).subs(x, 2), (2/x + exp(x)).subs(x, 2))
check('L6.1.p3', integrate(3*x**2, (x, 1, x)) + 5, x**3 + 4)
c61 = integrate(R(4, 10)*q + 15, q) + 2000
check('L6.1.caso', (expand(c61), c61.subs(q, 100)), (R(1, 5)*q**2 + 15*q + 2000, 5500))
check('L6.2.p1', diff((x**2 + 3)**6/6, x), 2*x*(x**2 + 3)**5)
check('L6.2.p2', integrate(3*x**2 + 1, (x, 0, 2)), 10)
check('L6.2.p3', integrate(exp(5*x), x), exp(5*x)/5)
check('L6.2.caso', integrate(300 + 20*t, (t, 0, 6)), 2160)
check('L6.3.p1', integrate(4 - x**2, (x, -2, 2)), R(32, 3))
check('L6.3.p2', integrate(x - x**2, (x, 0, 1)), R(1, 6))
check('L6.3.p3', integrate(50 - q, (q, 0, 20)) - 30*20, 200)
q0 = solve(Eq(100 - R(1, 2)*q, 20 + R(3, 2)*q), q)[0]; p0 = 100 - R(1, 2)*q0
check('L6.3.caso', (q0, p0, integrate(100 - R(1, 2)*q - p0, (q, 0, q0)), integrate(p0 - 20 - R(3, 2)*q, (q, 0, q0))), (40, 80, 400, 1200))
check('L6.4.p1', diff(x*exp(2*x)/2 - exp(2*x)/4, x), x*exp(2*x))
check('L6.4.p2', apart(1/((x - 1)*(x + 1)), x), R(1, 2)/(x - 1) - R(1, 2)/(x + 1))
# T7
f71p = X**2*Y + 3*Y**2
check('L7.1.p1', (diff(f71p, X).subs({X: 1, Y: 2}), diff(f71p, Y).subs({X: 1, Y: 2})), (4, 13))
f72p = X**2 + 2*Y**2 - 4*X + 8*Y
s72p = solve([diff(f72p, X), diff(f72p, Y)], [X, Y], dict=True)[0]
check('L7.2.p1', (s72p[X], s72p[Y], f72p.subs(s72p), diff(f72p, X, 2)*diff(f72p, Y, 2) - diff(f72p, X, Y)**2), (2, -2, -12, 8))
s73p = solve([Y - lam, X - lam, X + Y - 20], [X, Y, lam], dict=True)[0]
check('L7.3.p1', (s73p[X], s73p[Y], (X*Y).subs(s73p), s73p[lam]), (10, 10, 100, 10))
# T8
# T7 sesiones 1–2 (material del profesor, ejemplos propios)
Z3 = symbols('z', real=True)
w71 = X**3*exp(X + 2*Y)
check_true('L7.1.e1', simplify(diff(w71, X) - X**2*(X + 3)*exp(X + 2*Y)) == 0 and simplify(diff(w71, Y) - 2*X**3*exp(X + 2*Y)) == 0 and diff(w71, X).subs({X: 1, Y: R(-1, 2)}) == 4 and diff(w71, Y).subs({X: 1, Y: R(-1, 2)}) == 2)
f713 = X*Y**2 + Y*Z3**3 + 2*X**2*Z3
pt = {X: 1, Y: 2, Z3: 1}
check_true('L7.1.e2', diff(f713, X) == Y**2 + 4*X*Z3 and diff(f713, Y) == 2*X*Y + Z3**3 and diff(f713, Z3) == 3*Y*Z3**2 + 2*X**2 and (diff(f713, X).subs(pt), diff(f713, Y).subs(pt), diff(f713, Z3).subs(pt)) == (8, 5, 8) and 4 + 4 == 8 and 4 + 1 == 5 and 6 + 2 == 8)
check_true('L7.1.e3', diff(500 - 6*pA - 2*pB, pB) == -2 and diff(300 - 4*pB - R(1, 2)*pA, pA) == R(-1, 2))
z714 = X**3*Y**2 - 2*X*Y**4 + 5*Y
check_true('L7.1.p2', diff(z714, X) == 3*X**2*Y**2 - 2*Y**4 and diff(z714, Y) == 2*X**3*Y - 8*X*Y**3 + 5)
f715 = X**2*Y*Z3 + Y*Z3**2
check_true('L7.1.p3', diff(f715, X) == 2*X*Y*Z3 and diff(f715, Y) == X**2*Z3 + Z3**2 and diff(f715, Z3) == X**2*Y + 2*Y*Z3)
c716 = R(3, 100)*X**2 + R(2, 100)*X*Y + 50*X + 70*Y + 4000
check_true('L7.1.p4', diff(c716, X).subs({X: 100, Y: 200}) == 60 and diff(c716, Y).subs({X: 100, Y: 200}) == 72 and R(6, 100)*100 == 6 and R(2, 100)*200 == 4 and R(2, 100)*100 == 2)
check_true('L7.1.p5', diff(400 - 5*pA + 3*pB, pB) == 3 and diff(250 - 2*pB - pA, pA) == -1)
cS = R(3, 100)*X**2 + R(2, 100)*X*Y + R(4, 100)*Y**2 + 280*X + 420*Y + 60000
check_true('L7.1.caso', diff(cS, X).subs({X: 1000, Y: 500}) == 350 and diff(cS, Y).subs({X: 1000, Y: 500}) == 480)
f721 = X**3 + Y**3 - 3*X*Y
c721 = solve([diff(f721, X), diff(f721, Y)], [X, Y], dict=True)
c721 = sorted([(s[X], s[Y]) for s in c721 if s[X].is_real and s[Y].is_real])
D721 = expand(diff(f721, X, 2)*diff(f721, Y, 2) - diff(f721, X, Y)**2)
check_true('L7.2.e1', c721 == [(0, 0), (1, 1)] and D721 == 36*X*Y - 9 and D721.subs({X: 0, Y: 0}) == -9 and D721.subs({X: 1, Y: 1}) == 27 and f721.subs({X: 1, Y: 1}) == -1 and diff(f721, X, 2).subs(X, 1) == 6)
f722 = X**2 + 6*X + 3*Y**2 - 6*Y + 20
check_true('L7.2.e2', solve([diff(f722, X), diff(f722, Y)], [X, Y]) == {X: -3, Y: 1} and expand((X + 3)**2 + 3*(Y - 1)**2 + 8 - f722) == 0 and f722.subs({X: -3, Y: 1}) == 8 and 9 + 3 + 8 == 20)
f723 = X**4 + Y**4
check_true('L7.2.e3', (diff(f723, X, 2)*diff(f723, Y, 2) - diff(f723, X, Y)**2).subs({X: 0, Y: 0}) == 0 and (diff(X**4 - Y**4, X, 2)*diff(X**4 - Y**4, Y, 2)).subs({X: 0, Y: 0}) == 0)
l_, k_ = symbols('l k', real=True)
P724 = R(6, 10)*l_**2 - R(2, 100)*l_**3 + R(15, 10)*k_**2 - R(1, 10)*k_**3
c724 = sorted((s[l_], s[k_]) for s in solve([diff(P724, l_), diff(P724, k_)], [l_, k_], dict=True))
Pll, Pkk, Plk = diff(P724, l_, 2), diff(P724, k_, 2), diff(P724, l_, k_)
D724 = lambda a_, b_: (Pll*Pkk - Plk**2).subs({l_: a_, k_: b_})
check_true('L7.2.e4', c724 == [(0, 0), (0, 10), (20, 0), (20, 10)] and Plk == 0 and Pll.subs(l_, 20) == R(-6, 5) and Pkk.subs(k_, 10) == -3 and D724(20, 10) == R(18, 5) and D724(0, 0) == R(18, 5) and Pll.subs(l_, 0) == R(6, 5) and D724(0, 10) < 0 and D724(20, 0) < 0 and P724.subs({l_: 20, k_: 10}) == 130 and 240 - 160 + 150 - 100 == 130)
C725 = X*Y + 64/Y + 64/X
s725 = [s for s in solve([diff(C725, X), diff(C725, Y)], [X, Y], dict=True) if s[X].is_real and s[X] > 0]
D725 = (diff(C725, X, 2)*diff(C725, Y, 2) - diff(C725, X, Y)**2).subs(s725[0])
check_true('L7.2.e5', len(s725) == 1 and (s725[0][X], s725[0][Y]) == (4, 4) and R(32, 16) == 2 and C725.subs(s725[0]) == 48 and diff(C725, X, 2).subs(s725[0]) == 2 and D725 == 3)
f72b = X**2 + Y**2 - 4*X + 10*Y + 30
check_true('L7.2.p2', solve([diff(f72b, X), diff(f72b, Y)], [X, Y]) == {X: 2, Y: -5} and f72b.subs({X: 2, Y: -5}) == 1 and expand((X - 2)**2 + (Y + 5)**2 + 1 - f72b) == 0)
f72c = X**2 - 2*Y**2 + 4*X + 8*Y
check_true('L7.2.p3', solve([diff(f72c, X), diff(f72c, Y)], [X, Y]) == {X: -2, Y: 2} and diff(f72c, X, 2)*diff(f72c, Y, 2) - diff(f72c, X, Y)**2 == -8)
cc, dd = symbols('c d', real=True)
Q72 = 19*cc + 22*dd - 2*cc**2 - 3*dd**2 - cc*dd
check_true('L7.2.p4', solve([diff(Q72, cc), diff(Q72, dd)], [cc, dd]) == {cc: 4, dd: 3} and diff(Q72, cc, 2)*diff(Q72, dd, 2) - diff(Q72, cc, dd)**2 == 23 and Q72.subs({cc: 4, dd: 3}) == 71)
Pcf = (pA - 3)*200*(pB - pA) + (pB - 4)*200*(10 + pA - 2*pB)
scf = solve([diff(Pcf, pA), diff(Pcf, pB)], [pA, pB])
check_true('L7.2.caso', diff(Pcf, pA, 2) < 0 and (diff(Pcf, pA, 2)*diff(Pcf, pB, 2) - diff(Pcf, pA, pB)**2) > 0 and scf[pA] > 3 and scf[pB] > 4 and 200*(scf[pB] - scf[pA]) > 0 and 200*(10 + scf[pA] - 2*scf[pB]) > 0)
check('L8.1.p1', Matrix([[1, 2], [0, 1]])*Matrix([[3, 0], [1, 2]]), Matrix([[5, 4], [1, 2]]))
check('L8.2.p1', solve([x + y - 5, x - y - 1], [x, y]), {x: 3, y: 2})
check('L8.2.err', (8 - 2*5, solve([x + y - 5, 2*x + y - 8], [x, y])), (-2, {x: 3, y: 2}))
M83 = Matrix([[3, 1], [2, 4]])
check('L8.3.p1', (M83.det(), M83.inv()), (10, Matrix([[4, -1], [-2, 3]])/10))
check('L8.3.p2', Matrix([[2, 4], [1, 2]]).det(), 0)

# ───────────────────────── Explorables (src/viz/**): default/preset numbers shown in the lectura ─────────────────────────
check('VIZ.punto-muerto', (solve(Eq(20*q, 12*q + 4000), q)[0], solve(Eq(20*q, 12*q + 6000), q)[0]), (500, 750))
check('VIZ.acercarse', limit(R(18, 100)*(x**2 - 2500)/(x - 50), x, 50), 18)
check('VIZ.equilibrio', (solve(Eq(120 - x, 40 + x), x)[0], solve(Eq(120 - x, 40 + 8 + x), x)[0]), (40, 36))
cm = R(1, 100)*q**3 - R(6, 10)*q**2 + 25*q + 800
check('VIZ.marginal', (cm.subs(q, 31) - cm.subs(q, 30), diff(cm, q).subs(q, 30)), (R(1631, 100), 16))
check('VIZ.riemann', integrate(5 - x**2, (x, 0, 2)), R(22, 3))
check('VIZ.tfc.b', (integrate(5 - x**2, (x, 0, 3)), diff(5*x - x**3/3, x)), (6, 5 - x**2))
xc = symbols('xc', positive=True)
check('VIZ.cerca', ([s_ for s_ in solve(diff(2*xc + 28800/xc, xc), xc)][0], R(9600, 120), (2*xc + 28800/xc).subs(xc, 120)), (120, 80, 480))
check('VIZ.lote', ([s for s in solve(diff(3600*50/q + q*1/2, q), q) if s > 0][0], (3600*50/q + q/2).subs(q, 600)), (600, 600))
lx, ky = symbols('lx ky', positive=True)
check('VIZ.leontief', (eye(2) - Matrix([[R(2, 10), R(3, 10)], [R(4, 10), R(1, 10)]])).inv()*Matrix([120, 90]), Matrix([225, 200]))
check('VIZ.gauss.a', Matrix([[1, 1, 1], [2, -1, 1], [1, 2, -1]]).solve(Matrix([6, 3, 2])), Matrix([1, 2, 3]))
check('VIZ.gauss.b', Matrix([[1, 2, 1], [2, 1, 1], [1, 1, 2]]).solve(Matrix([80, 70, 70])), Matrix([15, 25, 15]))
check('VIZ.excedentes', (q0, p0), (40, 80))
check('VIZ.det-area', Matrix([[3, 1], [1, 2]]).det(), 5)
check('VIZ.diferencial', (diff(x**2, x)*R(2, 100)).subs(x, 2), R(8, 100))
check('VIZ.area-signo', (integrate(x**2 - 4, (x, 0, 3)), -integrate(x**2 - 4, (x, 0, 2)) + integrate(x**2 - 4, (x, 2, 3)), integrate(x**2 - 1, (x, -2, 2)), integrate(abs(x**2 - 1), (x, -2, 2)), integrate(2 + x - x**2, (x, -1, 2))), (-3, R(23, 3), R(4, 3), 4, R(9, 2)))
check('VIZ.elasticidad', (solve(Eq((p/(500 - 2*p))*2, 1), p)[0], (p*(500 - 2*p)).subs(p, 125)), (125, 31250))

# ───────────────────────── Retos visuales (src/config/retos.ts) ─────────────────────────
check('V1.1', solve(Eq(6000/(p - 28), 400), p)[0], 43)
check('V1.2', (2**2 - 4*1*1, solve(x**2 + 2*x + 1, x)), (0, [-1]))
check_true('V1.3', all(factor(x**2 - x + c_) != x**2 - x + c_ for c_ in (-2, -6, -12, -20)) and all(factor(x**2 - x + c_) == x**2 - x + c_ for c_ in (-1, -3, -4, -5, -7, -8, -9, -10, -11)))
check_true('V1.4', solveset(Abs(x - 500) <= 3, x, S.Reals) == Interval(497, 503))
check('V2.1', solve(Eq(100 - R(1, 2)*32, 20 + R(3, 2)*32 + t), t)[0], 16)
check('V2.2', (solve(Eq(-b/(2*(-2)), 40), b)[0], (160*q - 2*q**2).subs(q, 40)), (160, 3200))
check('V2.3', solve(Eq(18 + R(18, 100)*(x - 150), 36), x)[0], 250)
check('V2.4', (solve(Eq(2*a + 1, 7), a)[0], (x - 1)/2), (3, (x - 1)/2)); check('V2.4b', ((x - 1)/2).subs(x, 7), 3)
check_true('V2.5', 5000*R(105, 100)**14 < 10000 < 5000*R(105, 100)**15)
check('V2.5b', 5000*R(105, 100)**14, 9899.66); check('V2.5c', 5000*R(105, 100)**15, 10394.64)
check('V3.1', (limit(150 + 10*x, x, 10, '-'), limit(200 + 8*x, x, 10, '+')), (250, 280))
check('V3.2', limit((x**2 + x - 6)/(x - 2), x, 2), 5)
check('V3.3', (limit((80*t + 5)/(t + 1), t, oo), solve(Eq(80 - (80*t + 5)/(t + 1), 1), t)[0]), (80, 74))
check('V3.4', solve(Eq(500/t, 1000), t)[0], R(1, 2))
check('V3.5', limit((x**2 - 9)/(x - 3), x, 3), 6)
check('V4.1', set(solve(diff(x**3 - 3*x, x), x)), {-1, 1})
cq = R(1, 100)*q**3 - R(6, 10)*q**2 + 25*q + 800
check('V4.2', (solve(diff(cq, q, 2), q)[0], diff(cq, q).subs(q, 20)), (20, 13))
check('V4.3', solve(Eq((p/(500 - 2*p))*2, 1), p)[0], 125)
check('V4.4', (diff((2*x - 1)**2, x), solve(Eq(diff((2*x - 1)**2, x), 12), x)[0]), (8*x - 4, 2))
check('V4.5', solve(Eq(diff(log(x), x), 2), x)[0], R(1, 2))
xp = symbols('xp', positive=True)
check('V5.1', (solve(diff(2*xp + 28800/xp, xp), xp)[0], (2*xp + 28800/xp).subs(xp, 120)), (120, 480))
check('V5.2', (solve(diff(q*(60 - q/5), q), q)[0], (q*(60 - q/5)).subs(q, 150), 60 - R(150, 5)), (150, 4500, 30))
check('V5.3', (solve(Eq(400 - 4*q, R(4, 10)*q + 4 + 22), q)[0], 400 - 4*85, R(4, 10)*85 + 4 + 22), (85, 60, 60))
qp = symbols('qp', positive=True)
check('V5.4', (solve(diff(180000/qp + qp/2, qp), qp)[0], (180000/qp + qp/2).subs(qp, 600)), (600, 600))
f55 = x**3 - 3*x**2 - 9*x + 5
check('V5.5', (set(solve(diff(f55, x), x)), f55.subs(x, -1), f55.subs(x, 5), f55.subs(x, 3), f55.subs(x, -2)), ({-1, 3}, 10, 10, -22, 3))
f56 = 2*x**3 - 9*x**2 + 12*x
check('V5.6', (set(solve(diff(f56, x), x)), solve(diff(f56, x, 2), x)), ({1, 2}, [R(3, 2)]))
def mid_err(n_):
    h_ = R(2, n_)
    return sum((5 - (h_*(i + R(1, 2)))**2)*h_ for i in range(n_)) - R(22, 3)
check('V6.1', (mid_err(8), mid_err(9)), (R(1, 96), R(2, 243)))
check_true('V6.1b', mid_err(8) > R(1, 100) > mid_err(9))
check('V6.2', (solve(5 - xp**2, xp)[0], integrate(5 - x**2, (x, 0, sqrt(5)))), (sqrt(5), 10*sqrt(5)/3))
check('V6.3', -integrate(x**2 - 4, (x, 0, 2)) + integrate(x**2 - 4, (x, 2, 3)), R(23, 3))
check('V6.4', (max(solve(Eq(R(1, 4)*((a - 20)/2)**2, 625), a)), R(120 - 20, 2)), (120, 50))
check('V6.5', 150 - (R(5, 100)*10**2 + 2*10), 125)
check('V7.1', (R(16000, 40), (16000 - 20*400)/80, 50*sqrt(400*100)), (400, 100, 10000))
check('V7.2', (R(20000, 40), (20000 - 20*500)/80, 50*sqrt(500*125), 50*sqrt(500*125) - 50*sqrt(400*100), R(625, 1000)*4000), (500, 125, 12500, 2500, 2500))
check('V7.3', (solve(Eq(2*x*2, -6), x)[0], diff(x**2*y + 3*y**2, x)), (R(-3, 2), 2*x*y))
cxy = 2*x**2 + x*y + y**2 + 100
check('V7.4', (solve([diff(cxy, x), diff(cxy, y)], [x, y]), cxy.subs({x: 0, y: 0})), ({x: 0, y: 0}, 100))
check('V8.1', Matrix([[1, 1, 5], [2, 2, 10]]).rank(), 1)
check_true('V8.2', 1*2 + 1*3 == 5 and Matrix([[1, 1], [2, 2]]).det() == 0)
check('V8.3', Matrix([[2, 1], [1, R(1, 2)]]).det(), 0)
check('V8.4', (eye(2) - Matrix([[R(2, 10), R(3, 10)], [R(4, 10), R(1, 10)]]))*Matrix([300, 300]), Matrix([150, 150]))
Ar = Matrix([[1, 1, 1], [1, 2, 3], [2, 3, 4]]); Ab = Ar.row_join(Matrix([3, 6, 9]))
check('V8.5', (Ar.rank(), Ab.rank(), Ar.row_join(Matrix([3, 6, 10])).rank(), Matrix([[1, 1, 1], [1, 2, 3], [2, 3, 5]]).rank()), (2, 2, 3, 3))

# ───────────────────────── /formulario one-line examples (src/data/formulario.ts) ─────────────────────────
check('FORM.D1', diff((3*x - 1)**4, x), 12*(3*x - 1)**3)
check('FORM.D2', diff(sqrt(x**2 + 9), x), x/sqrt(x**2 + 9))
check('FORM.D3', diff(x*exp(2*x), x), exp(2*x)*(1 + 2*x))
check('FORM.D4', diff(log(3*x**2 + 1), x), 6*x/(3*x**2 + 1))
check('FORM.I1', diff((x**2 + 3)**6/6, x), 2*x*(x**2 + 3)**5)
check('FORM.I2', diff(log(x**2 + 1), x), 2*x/(x**2 + 1))
check('FORM.I3', diff(exp(5*x)/5, x), exp(5*x))

# ───────────────────────── T8 rebuilt around the teacher's sessions 2–3 (src/lessons/t8.ts) ─────────────────────────
A86 = Matrix([[1, 1, 1], [2, -1, 1], [1, 2, -1]]); b86 = Matrix([6, 3, 2])
check_true('L8.S2.det', A86.det() == 7 and 1*(1 - 2) - 1*(-2 - 1) + 1*(4 + 1) == 7 and (1 + 1 + 4) - (-1 + 2 - 2) == 7)
def _col(M, i, v):
    M2 = M.copy(); M2[:, i] = v; return M2
check_true('L8.S3.cramer', [_col(A86, i, b86).det() for i in range(3)] == [7, 14, 21]
           and 6*(1 - 2) - 1*(-3 - 2) + 1*(6 + 2) == 7 and 1*(-3 - 2) - 6*(-2 - 1) + 1*(4 - 3) == 14
           and 1*(-2 - 6) - 1*(4 - 3) + 6*(4 + 1) == 21 and A86.LUsolve(b86) == Matrix([1, 2, 3]))
check_true('L8.S3.p3', Matrix([[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 0, 5]]).rank() > Matrix([[1, 0, 0], [0, 1, 0], [0, 0, 0]]).rank())

# ───────────────────────── /repaso · simulacros de la guía de estudio (src/data/repaso.ts) ─────────────────────────
# Simulacro 1
check_true('SIM1.1', set(solve(3*x**2 + 5*x - 2, x)) == {R(1, 3), -2} and sum(3*kk - 1 for kk in range(1, 5)) == 26)
f1 = x**4 - 4*x**2
check_true('SIM1.2', simplify(f1.subs(x, -x) - f1) == 0 and f1.subs(x, 0) == 0 and set(solve(f1, x)) == {0, 2, -2})
check_true('SIM1.3', limit((x**2 + 3*x + 2)/(x + 1), x, -1) == 1 and limit((4*x**3 - x)/(2*x**3 + 7*x**2), x, oo) == 2)
check_true('SIM1.4', limit((x**2 - 1)/(x - 1), x, 1) == 2 and cancel((x**2 - 1)/(x - 1)) == x + 1)
check_true('SIM1.5', simplify(diff(2*x**5 + 3/x - 4*sqrt(x), x) - (10*x**4 - 3/x**2 - 2/sqrt(x))) == 0
           and expand(diff((3*x**2 - 1)*(x + 4), x)) == 9*x**2 + 24*x - 1
           and simplify(diff((3*x - 2)/(x + 2), x) - 8/(x + 2)**2) == 0)
check('SIM1.6', diff((3*x**2 + 1)**4, x), 24*x*(3*x**2 + 1)**3)
f7 = x**3 - 3*x**2 - 9*x + 5
check_true('SIM1.7', set(solve(diff(f7, x), x)) == {-1, 3} and f7.subs(x, -1) == 10 and f7.subs(x, 3) == -22
           and diff(f7, x, 2).subs(x, -1) < 0 and diff(f7, x, 2).subs(x, 3) > 0 and solve(diff(f7, x, 2), x) == [1] and f7.subs(x, 1) == -6)
B8 = (180 - 3*q)*q - (q**2 + 20*q + 800)
check_true('SIM1.8', expand(B8) == -4*q**2 + 160*q - 800 and solve(diff(B8, q), q) == [20] and 180 - 3*20 == 120 and B8.subs(q, 20) == 800 and diff(B8, q, 2) == -8)
F9 = x**4 + x**2 - 5*log(x) + exp(x)
check_true('SIM1.9', simplify(diff(F9, x) - (4*x**3 + 2*x - 5/x + exp(x))) == 0
           and simplify(diff((x**3 + 2)**5/15, x) - x**2*(x**3 + 2)**4) == 0
           and integrate(R(4, 10)*q + 10, q) + 300 == R(1, 5)*q**2 + 10*q + 300 and (R(1, 5)*q**2 + 10*q + 300).subs(q, 30) == 780)
check_true('SIM1.10', integrate(3*x**2 + 1, (x, 0, 2)) == 10 and set(solve(4*x - x**2, x)) == {0, 4} and integrate(4*x - x**2, (x, 0, 4)) == R(32, 3))
# Simulacro 2
check_true('SIM2.1', set(solve(2*x**2 + 3*x - 2, x)) == {R(1, 2), -2} and sum(4*kk - 3 for kk in range(1, 7)) == 66)
h2 = x**3 - 9*x
check_true('SIM2.2', simplify(h2.subs(x, -x) + h2) == 0 and h2.subs(x, 0) == 0 and set(solve(h2, x)) == {0, 3, -3})
check_true('SIM2.3', limit((x**2 - 3*x - 10)/(x - 5), x, 5) == 7 and limit((2*x**2 + 5)/(6*x**2 - x + 3), x, oo) == R(1, 3))
check_true('SIM2.4', simplify(diff(x**6 - 7/x + 8*sqrt(x), x) - (6*x**5 + 7/x**2 + 4/sqrt(x))) == 0
           and expand(diff((2*x**2 - 3)*(x + 5), x)) == 6*x**2 + 20*x - 3
           and simplify(diff((x + 4)/(2*x - 1), x) + 9/(2*x - 1)**2) == 0)
f25 = -x**3 + 3*x**2 + 9*x - 2
check_true('SIM2.5', set(solve(diff(f25, x), x)) == {-1, 3} and f25.subs(x, -1) == -7 and f25.subs(x, 3) == 25
           and diff(f25, x, 2).subs(x, -1) > 0 and diff(f25, x, 2).subs(x, 3) < 0 and solve(diff(f25, x, 2), x) == [1] and f25.subs(x, 1) == 9)
B26 = (300 - 4*q)*q - (2*q**2 + 60*q + 1500)
check_true('SIM2.6', expand(B26) == -6*q**2 + 240*q - 1500 and solve(diff(B26, q), q) == [20] and 300 - 4*20 == 220 and B26.subs(q, 20) == 900 and diff(B26, q, 2) == -12)
F27 = 3*x**3 - 3*x**2 + 2*log(x) - exp(x)
check_true('SIM2.7', simplify(diff(F27, x) - (9*x**2 - 6*x + 2/x - exp(x))) == 0
           and simplify(diff((x**2 - 4)**6/12, x) - x*(x**2 - 4)**5) == 0
           and integrate(R(8, 10)*q + 6, q) + 400 == R(2, 5)*q**2 + 6*q + 400 and (R(2, 5)*q**2 + 6*q + 400).subs(q, 25) == 800)
check_true('SIM2.8', integrate(4*x - 1, (x, 1, 4)) == 27 and set(solve(x**2 - 3*x, x)) == {0, 3} and integrate(x**2 - 3*x, (x, 0, 3)) == R(-9, 2))
q9 = solve(Eq(50 - R(1, 2)*q, 10 + R(1, 2)*q), q)[0]
check_true('SIM2.9', q9 == 40 and 50 - R(1, 2)*40 == 30 and integrate(50 - R(1, 2)*q - 30, (q, 0, 40)) == 400 and integrate(30 - (10 + R(1, 2)*q), (q, 0, 40)) == 400)
g10 = x**2*y**3 + 5*x*y - 2*x; h10 = x**2 + 2*y**2 - 2*x*y - 2*x + 4*y
H10 = Matrix([[diff(h10, x, 2), diff(h10, x, y)], [diff(h10, y, x), diff(h10, y, 2)]])
c10 = solve([3*x + 2*y - 120, y - 3*lam, x - 2*lam], [x, y, lam])
check_true('SIM2.10', diff(g10, x).subs({x: 2, y: 1}) == 7 and diff(g10, y).subs({x: 2, y: 1}) == 22
           and solve([diff(h10, x), diff(h10, y)], [x, y]) == {x: 0, y: -1} and H10.det() == 4 and H10[0, 0] > 0 and h10.subs({x: 0, y: -1}) == -2
           and c10 == {x: 20, y: 30, lam: 10} and 20*30 == 600)
A11 = Matrix([[1, 1, 1], [1, -1, 2], [2, 1, -1]]); b11 = Matrix([9, 7, 3])
check_true('SIM2.11', A11.det() == 7 and [_col(A11, i, b11).det() for i in range(3)] == [14, 21, 28] and A11.LUsolve(b11) == Matrix([2, 3, 4]))
A12 = Matrix([[2, 1], [5, 3]])
check_true('SIM2.12', A12.det() == 1 and A12.inv() == Matrix([[3, -1], [-5, 2]]) and A12*A12.inv() == eye(2))

# ───────────────────────── EXAM PREP · practice and worked examples in src/data/examprep.ts ─────────────────────────
_xp = symbols('x', positive=True)
def eqv(i, *es): check_true(f'EP.{i}', all(simplify(e - es[0]) == 0 for e in es[1:]))
def roots(i, e, s): check_true(f'EP.{i}', set(solve(e, x)) == set(s))
eqv('1a', 7 - 3*(x - 2), 13 - 3*x); eqv('1b', (4*x - 5) - (2*x - 9), 2*x + 4); eqv('1c', (x - 5)**2, x**2 - 10*x + 25); eqv('1d', (x + 4)*(x - 2), x**2 + 2*x - 8); check('EP.1e', -2**2 + (-3)**2, 5)
eqv('1ej', 5 - 2*(x - 3), 11 - 2*x)
check('EP.2a', R(3, 4) - R(2, 3), R(1, 12)); check('EP.2b', R(2, 5)/R(4, 15), R(3, 2)); eqv('2c', (x**2 - 25)/(x**2 - 5*x), (x + 5)/x); eqv('2d', (3*x + 6)/3, x + 2); eqv('2e', 2/x + 3/(x + 1), (5*x + 2)/(x*(x + 1)))
eqv('2ej', (x**2 - 4)/(x**2 + 2*x), (x - 2)/x)
eqv('3a', (3*x**2)**3, 27*x**6); eqv('3b', x**7/x**3*x**2, x**6); check('EP.3d', Integer(8)**R(2, 3), 4); eqv('3e', sqrt(_xp)*_xp, _xp**R(3, 2)); eqv('3ej', (2*x**2)**3, 8*x**6)
eqv('4a', 6*x**2 - 9*x, 3*x*(2*x - 3)); eqv('4b', x**2 - 36, (x + 6)*(x - 6)); eqv('4c', x**2 + 2*x - 15, (x + 5)*(x - 3)); eqv('4d', x**3 - 16*x, x*(x + 4)*(x - 4)); eqv('4e', 3*x**2 + 10*x - 8, (3*x - 2)*(x + 4)); eqv('4ej', 2*x**2 + 5*x - 3, (2*x - 1)*(x + 3))
roots('5a', 3*(x - 2) - x - 8, [7]); roots('5b', x**2 - 7*x + 10, [2, 5]); roots('5c', 3*x**2 - 2*x - 1, [1, R(-1, 3)]); roots('5d', x**2 - 6*x, [0, 6]); roots('5e', x**2 + 2*x + 5, []); roots('5ej', 2*x**2 - 3*x - 5, [R(5, 2), -1])
check_true('EP.6a', solveset(4*x - 7 < 9, x, S.Reals) == Interval.open(-oo, 4)); check_true('EP.6b', solveset(6 - 5*x <= 21, x, S.Reals) == Interval(-3, oo)); check_true('EP.6d', solveset(Abs(2*x - 1) <= 7, x, S.Reals) == Interval(-3, 4)); check('EP.6e', Abs(3 - sqrt(10)), sqrt(10) - 3); check_true('EP.6ej', solveset(3 - 2*x >= 11, x, S.Reals) == Interval(-oo, -4))
check('EP.7a', sum(5*j - 2 for j in range(1, 7)), 93); check('EP.7b', sum(j**2 for j in range(1, 5)), 30); check('EP.7c', sum(3 for j in range(4, 9)), 15); check('EP.7d', sum(2*j + 1 for j in range(3, 8)), 55); check_true('EP.7e', [2*j for j in range(1, 21)] == list(range(2, 41, 2))); check('EP.7ej', sum(2*j + 3 for j in range(1, 6)), 45)
check('EP.8a', solve(40*q - (28*q + 6000), q)[0], 500); check('EP.8b', solve(40*q - (28*q + 6000) - 4200, q)[0], 850); roots('8c', x*(x + 3) - 40, [5, -8]); check('EP.8d', solve(R(5, 100)*x + R(3, 100)*(20000 - x) - 800, x)[0], 10000); check('EP.8ej', solve(25*q - (15*q + 2000) - 3000, q)[0], 500)
_f = x**4 - 9*x**2; check_true('EP.2.1', expand(_f.subs(x, -x) - _f) == 0); roots('2.1b', _f, [0, 3, -3]); roots('2.2', x**2 - 2*x - 8, [4, -2]); roots('2.ej', x**3 - 4*x, [0, 2, -2])
check('EP.3.1', limit((x**2 - 4)/(x**2 - 2*x), x, 2), 2); check('EP.3.2', limit((5*x**2 - 1)/(2*x**2 + 3*x), x, oo), R(5, 2)); check('EP.3.3', limit((x**2 - 9)/(x - 3), x, 3), 6); check('EP.3.ej', limit((x**2 - x - 6)/(x - 3), x, 3), 5)
eqv('4.1', diff(3*_xp**4 - 2/_xp + 6*sqrt(_xp), _xp), 12*_xp**3 + 2/_xp**2 + 3/sqrt(_xp)); eqv('4.2', diff((x**2 + 1)*(3*x - 2), x), 9*x**2 - 4*x + 3); eqv('4.3', diff((2*x + 1)/(x - 3), x), -7/(x - 3)**2); eqv('4.4', diff((2*x**2 - 5)**4, x), 16*x*(2*x**2 - 5)**3); eqv('4.ej', diff((x**2 + 1)**3, x), 6*x*(x**2 + 1)**2)
_f = x**3 - 6*x**2 + 9*x + 1; eqv('5.1', diff(_f, x), 3*(x - 1)*(x - 3)); check_true('EP.5.1b', [_f.subs(x, v) for v in (1, 3, 2)] == [5, 1, 3] and diff(_f, x, 2).subs(x, 1) < 0 < diff(_f, x, 2).subs(x, 3) and solve(diff(_f, x, 2), x) == [2])
_B = (120 - q)*q - (q**2 + 20*q + 300); check_true('EP.5.2', expand(_B) == -2*q**2 + 100*q - 300 and solve(diff(_B, q), q) == [25] and 120 - 25 == 95 and _B.subs(q, 25) == 950 and diff(_B, q, 2) == -4)
_B = (100 - 2*q)*q - (20*q + 200); check_true('EP.5.ej', expand(_B) == -2*q**2 + 80*q - 200 and solve(diff(_B, q), q) == [20] and 100 - 2*20 == 60 and _B.subs(q, 20) == 600)
eqv('6.1', diff(2*_xp**3 - 4*log(_xp) + 2*exp(_xp), _xp), 6*_xp**2 - 4/_xp + 2*exp(_xp)); eqv('6.2', diff((x**2 + 3)**5/10, x), x*(x**2 + 3)**4); check('EP.6.3', integrate(2*x + 1, (x, 1, 3)), 10); check('EP.6.4', integrate(6*x - x**2, (x, 0, 6)), 36); check_true('EP.6.5', solve(40 - q - (10 + q), q) == [15] and integrate(40 - q - 25, (q, 0, 15)) == R(225, 2) == integrate(25 - (10 + q), (q, 0, 15))); eqv('6.ej', integrate(R(6, 10)*q + 5, q) + 200, R(3, 10)*q**2 + 5*q + 200)
_g = x**3*y**2 + 4*x*y; check_true('EP.7.1', diff(_g, x).subs({x: 1, y: 2}) == 20 and diff(_g, y).subs({x: 1, y: 2}) == 8)
_h = x**2 + 3*y**2 - 2*x*y - 4*x; check_true('EP.7.2', solve([diff(_h, x), diff(_h, y)], [x, y]) == {x: 3, y: 1} and diff(_h, x, 2)*diff(_h, y, 2) - diff(_h, x, y)**2 == 8 and _h.subs({x: 3, y: 1}) == -6)
check_true('EP.7.3', solve([y - 5*lam, x - 2*lam, 5*x + 2*y - 100], [x, y, lam]) == {x: 10, y: 25, lam: 5}); check_true('EP.7.ej', solve([y - 2*lam, x - 4*lam, 2*x + 4*y - 80], [x, y, lam]) == {x: 20, y: 10, lam: 5})
_A = Matrix([[1, 1, 1], [2, -1, 1], [1, 2, -1]]); _b = Matrix([6, 3, 2]); check_true('EP.8.1', _A.det() == 7 and [_col(_A, i, _b).det() for i in range(3)] == [7, 14, 21]); check_true('EP.8.2', Matrix([[3, 2], [4, 3]]).inv() == Matrix([[3, -2], [-4, 3]]))
_A = Matrix([[3, 1], [2, -1]]); _b = Matrix([9, 1]); check_true('EP.8.ej', _A.det() == -5 and [_col(_A, i, _b).det() for i in range(2)] == [-10, -15])

# ───────────────────────── ANSWER BOXES · src/data/partes.ts: every box, formula, interval and option of the 80 exercises and the two mock exams ─────────────────────────
import re
from pathlib import Path
from sympy import sign, sympify
from sympy.calculus.util import continuous_domain
_ts = dict(re.findall(r"^  '((?:[EP]|SIM)[\d.]+)': \[(.*)\],$", (Path(__file__).resolve().parent.parent / 'src/data/partes.ts').read_text(encoding='utf8'), re.M))
_dec = lambda s: re.sub(r'(\d),(\d)', r'\1.\2', s.replace('−', '-'))
_LOC = {str(v): v for v in (x, y, q, h, t)} | {'x': _xp, 'e': E}   # x > 0 so that √x and ln x simplify
def _num(s): return {'∞': oo, '-∞': -oo}.get(_dec(s)) or R(_dec(s))
def _expr(s): return sympify(s.replace('^', '**'), locals=_LOC, rational=True)
def _linea(s):
    """'⟦4⟧x ⟦±2⟧h ⟦±−3⟧' read as the whole expression 4x + 2h − 3."""
    for u, v in ((r'⟦±−([^⟧]*)⟧', r' -(\1)'), (r'⟦±([^⟧]*)⟧', r' +(\1)'), (r'⟦([^⟧]*)⟧', r'(\1)'), (r' \+ C$| €$', ''), (r'\[\[(.+?)//(.+?)\]\]', r'((\1)/(\2))'), (r'√', 'S'), (r'ln\|x\|', 'W'), (r'\^\{([^}]*)\}', r'^(\1)'), (r'(?<=[a-z0-9)])\s*(?=[a-zSW(])', '*')): s = re.sub(u, v, s)
    return _expr(_dec(s).replace('S(', 'sqrt(').replace('W', 'log(x)'))
def _itv(s):
    c = lambda v: {'inf': oo, '-inf': -oo}.get(v) or R(v)
    return Union(*[Interval(c(a), c(b), i == '(', d == ')') for i, a, b, d in re.findall(r'([\[(])([^,]+),([^\])]+)([\])])', s)])
_OPS = {'si': ('0', 'Sí'), 'no': ('0', 'No'), 'sim': (None, 'Par', 'Impar', 'Ninguna'), 'cuantas': (None, 'Una', 'Infinitas', 'Ninguna')}
_vistos = set()
def PT(i, *esperado):
    """One value for each line: an expression (the whole line is compared), a list (box by box), a set (interval), the text of the right option, or a function in a 1-tuple (the line is one of its antiderivatives)."""
    _vistos.add(i); ps = re.findall(r"\['([^']*)', (.*?)\](?=, \['|$)", _ts[i])
    check_true(f'PT.{i}', len(ps) == len(esperado), f'{len(ps)} lines, {len(esperado)} expected')
    for k, ((_, c), e) in enumerate(zip(ps, esperado)):
        if isinstance(e, str):
            f, n, resto = re.match(r'(\w+)(?:\((\d+)(.*)\))?$', c).groups(); got = _OPS[f][int(n or 0) + 1] if f in _OPS else re.findall(r"'([^']*)'", resto)[int(n)]; ok = got == e
        elif isinstance(e, list):
            bs = re.findall(r'⟦±?(≈?)([^⟧]*)⟧', c); got = [v for _, v in bs]
            ok = len(bs) == len(e) and all((abs(N(_num(v)) - N(w)) <= 0.005 if r_ else _num(v) == nsimplify(w, rational=True) if not isinstance(w, type(oo)) else _num(v) == w) for (r_, v), w in zip(bs, e))
        elif isinstance(e, tuple): got = _linea(c.strip("'")); ok = simplify(diff(got, _xp) - e[0].subs(x, _xp)) == 0
        elif c.startswith('itv'): got = _itv(re.search(r"'([^']*)'", c)[1]); ok = got == e
        else: got = _expr(re.search(r"'([^']*)'", c)[1]) if c.startswith('expr') else _linea(c.strip("'")); ok = simplify(got - S(e).subs(x, _xp)) == 0
        results.append((f'PT.{i}.{k + 1}', ok, got, e, ''))
_F = lambda e, v: [v, e.subs(x, v)]                                    # a point of the curve
_crit = lambda e: sorted(solve(diff(e, x), x))
# Tema 1
PT('E1.1', (x**3*y**-2)**2*x**-4*y**5); PT('E1.2', sqrt(50) - 2*sqrt(8) + sqrt(18)); PT('E1.3', 2*x**3 - 8*x, 6*x**2 + x - 2)
PT('E1.4', simplify(((x**2 - 9)/(x**2 + 5*x + 6))/((x - 3)/(x + 2))), sorted(set(solve(x**2 + 5*x + 6, x)) | set(solve(x + 2, x)) | set(solve(x - 3, x))))
PT('E1.5', solve((x + 1)/3 - (x - 2)/4 - 2, x)); PT('E1.6', sorted(solve(3*x**2 - 5*x - 2, x))); PT('E1.7', solve(49*q - 31*q - 7200, q), solve(49*q - 31*q - 7200 - 1800, q))
PT('E1.8', solveset(5 - 3*(x - 1) <= 2*x - 7, x, S.Reals)); PT('E1.9', solveset(Abs(x - 500) <= 4, x, S.Reals), solveset(Abs(2*x - 5) < 3, x, S.Reals)); PT('E1.10', [sum(2*j + 1 for j in range(1, 6))], [sum(3 for _ in range(1, 11))])
# Tema 2
PT('E2.1', continuous_domain(sqrt(x - 2)/(x - 5), x, S.Reals)); _f = 2*x**2 - 3*x; PT('E2.2', expand((_f.subs(x, x + h) - _f)/h))
_C = lambda v: 15 if v <= 20 else 15 + R(6, 10)*(v - 20); PT('E2.3', [_C(12)], [_C(35)], 'No' if limit(15 + R(6, 10)*(x - 20), x, 20) == _C(20) else 'Sí')
_d, _v = x - 10, R(121, 100)*x; _vd, _dv = _v.subs(x, _d), _d.subs(x, _v); PT('E2.4', _vd, _dv, [_vd.subs(x, 100)], [_dv.subs(x, 100)], 'Sí' if simplify(_vd - _dv) != 0 else 'No')
PT('E2.5', solve(Eq(y, (3*x - 2)/5), x)[0].subs(y, x)); _sim = lambda e: 'Par' if expand(e.subs(x, -x) - e) == 0 else 'Impar' if expand(e.subs(x, -x) + e) == 0 else 'Ninguna'; PT('E2.6', _sim(x**4 - 3*x**2 + 1), _sim(x**3 - 4*x), _sim(x**2 + x))
_f = -x**2 + 14*x - 40; PT('E2.7', [_f.subs(x, 0)], sorted(solve(_f, x)))
# Tema 3
PT('E3.1', [limit((x**2 - 2*x - 3)/(x - 3), x, 3)]); PT('E3.2', [limit((x**2 + 5*x + 6)/(x**2 - 4), x, -2)]); PT('E3.3', [limit((5*x**2 - 3*x)/(2*x**2 + 7), x, oo)], [limit((4*x + 1)/(x**3 - 2), x, oo)], [limit(x**3/(100*x**2 + 1), x, oo)])
_i, _j = limit(2*x + 1, x, 3), limit(x**2 - 1, x, 3); PT('E3.4', [_i], [_j], 'Sí' if _i == _j else 'No'); PT('E3.5', [limit(3/(x - 2), x, 2, '+')], [limit(3/(x - 2), x, 2, '-')], solve(x - 2, x))
_f = (x - 1)/(x**2 - 3*x + 2); _ev = [v for v in solve(x**2 - 3*x + 2, x) if limit(_f, x, v).is_finite]; PT('E3.6', [_ev[0], limit(_f, x, _ev[0])], [v for v in solve(x**2 - 3*x + 2, x) if v not in _ev])
PT('E3.7', solve(a + R(9, 100)*200 - R(12, 100)*200, a)); PT('E3.8', solveset(x**2 - x - 12 > 0, x, S.Reals), solveset((x + 1)/(x - 3) <= 0, x, S.Reals)); PT('E3.9', [limit((60*t + 2)/(t + 4), t, oo)]); _f = 3*x**2 - x; PT('E3.10', limit((_f.subs(x, x + h) - _f)/h, h, 0))
# Tema 4
_f = diff(4*x**5 - 3*x**2 + 7*x - 9, x); PT('E4.1', _f, [_f.subs(x, 1)]); PT('E4.2', diff(6*sqrt(_xp) - 4/_xp**2, _xp)); _f = x**3 - 2*x + 1; PT('E4.3', _f.subs(x, 2) + diff(_f, x).subs(x, 2)*(x - 2)); PT('E4.4', expand(diff((2*x + 1)*(x**2 - 3*x), x)))
PT('E4.5', diff((3*x - 1)/(x + 2), x)); PT('E4.6', diff((x**2 + 1)**5, x), diff(sqrt(3*x**2 + 4), x))
_f = R(1, 100)*q**3 - R(6, 10)*q**2 + 25*q + 800; PT('E4.7', diff(_f, q), [diff(_f, q).subs(q, 30)]); PT('E4.9', [diff(_f, q).subs(q, 30)*1], [_f.subs(q, 31) - _f.subs(q, 30)]); _f = diff(400*q/(q + 4), q); PT('E4.8', _f, [_f.subs(q, 16)])
_f = 2*x**2 + 3*x; _f = (diff(_f, x)/_f).subs(x, 3); PT('E4.10', [_f], [100*_f])
# Tema 5
_f = x**3 - 6*x**2 + 9*x + 1; _c = _crit(_f); check_true('PT.E5.1.signos', diff(_f, x).subs(x, _c[0] - 1) > 0 > diff(_f, x).subs(x, sum(_c)/2) and diff(_f, x).subs(x, _c[1] + 1) > 0); PT('E5.1', _c, _c, _F(_f, _c[0]), _F(_f, _c[1]))
_f = 2*x**3 + 3*x**2 - 12*x; _c = _crit(_f); check_true('PT.E5.2.signos', diff(_f, x, 2).subs(x, _c[0]) < 0 < diff(_f, x, 2).subs(x, _c[1])); PT('E5.2', _F(_f, _c[0]), _F(_f, _c[1]))
_f = x**4 - 4*x**3; _i = sorted(solve(diff(_f, x, 2), x)); check_true('PT.E5.3.signos', _crit(_f) == [0, 3] and diff(_f, x, 2).subs(x, 3) > 0 and diff(_f, x).subs(x, -1) < 0 and diff(_f, x).subs(x, 1) < 0 and diff(_f, x, 3).subs(x, 0) != 0 != diff(_f, x, 3).subs(x, 2)); PT('E5.3', _F(_f, 3), 'ningún extremo', _F(_f, _i[0]) + _F(_f, _i[1]))
_f = x**3 - 12*x; _c = sorted((_f.subs(x, v), v) for v in [-3, 5] + _crit(_f)); PT('E5.4', list(_c[-1]), list(_c[0])); _f = x**3 - 9*x**2 + 24*x; _i = solve(diff(_f, x, 2), x); check_true('PT.E5.5.signos', diff(_f, x, 2).subs(x, 2) < 0 < diff(_f, x, 2).subs(x, 4)); PT('E5.5', _i, _i, _F(_f, _i[0]))
_f = x*(600 - 2*x)/3; _c = _crit(_f)[0]; PT('E5.6', [_c, (600 - 2*_c)/3], [_f.subs(x, _c)]); _f = (50 - 2*x)*(800 + 40*x); _c = _crit(_f)[0]; PT('E5.7', [50 - 2*_c], [800 + 40*_c], [_f.subs(x, _c)])
_f = (x**2/2 + 20*x + 1250)/x; _c = max(_crit(_f)); PT('E5.8', [_c], [_f.subs(x, _c)]); _f = (180 - 3*x)*x - (x**2 + 20*x + 300); _c = _crit(_f)[0]; PT('E5.9', [_c, 180 - 3*_c], [_f.subs(x, _c)]); _f = 90*12000/x + R(15, 100)*40*x/2; _c = max(_crit(_f)); PT('E5.10', [_c], [12000/_c], [_f.subs(x, _c)])
# Tema 6
PT('E6.1', integrate(6*x**2 - 4*x + 5, x)); PT('E6.2', integrate(3/_xp + 2*exp(_xp) - sqrt(_xp), _xp)); _f = integrate(R(6, 10)*q + 12, q) + 500; PT('E6.3', _f, [_f.subs(q, 40)]); PT('E6.4', expand(integrate(300 - 4*q, q)/q))
_prim = lambda i, *pares: check_true(f'PT.{i}.deriv', all(simplify(diff(_expr(re.findall(r"expr\('([^']*)'", _ts[i])[k]), _xp) - f_) == 0 for k, f_ in enumerate(pares)))
_prim('E6.5', 6*_xp*(3*_xp**2 + 1)**4); _prim('E6.6', _xp*exp(_xp**2), (2*_xp + 3)/(_xp**2 + 3*_xp + 7)); _prim('E6.7', (_xp**2 + 4*_xp + 5)/(_xp + 2)); _vistos |= {'E6.5', 'E6.6', 'E6.7'}
PT('E6.8', [integrate(3*x**2 - 2*x, (x, 1, 3))]); _f = integrate(x/(x**2 + 1), (x, 0, 2)); check_true('PT.E6.9.ln', simplify(_f - log(5)/2) == 0); PT('E6.9', [R(1, 2), 5, _f]); PT('E6.10', [integrate(4 - x**2, (x, 0, 2)) + integrate(x**2 - 4, (x, 2, 3))]); PT('E6.11', [integrate(2*x - x**2, (x, 0, 2))])
_q0 = solve(90 - 2*q - (10 + 3*q), q)[0]; _p0 = 90 - 2*_q0; PT('E6.12', [_q0, _p0], [integrate(90 - 2*q - _p0, (q, 0, _q0))], [integrate(_p0 - (10 + 3*q), (q, 0, _q0))]); PT('E6.13', [integrate(2000*exp(t/20), (t, 2, 5))])
_y = [2, 3, 5, 4, 6]; PT('E6.14', [R(_y[0] + _y[4], 2) + sum(_y[1:4])], [R(_y[0] + 4*_y[1] + 2*_y[2] + 4*_y[3] + _y[4], 3)]); PT('E6.17', [integrate(x/sqrt(1 + x**2), (x, 0, sqrt(3)))])
# Tema 7
_f = 3*x**2*y - 2*x*y**3 + 5; _i, _j = diff(_f, x), diff(_f, y); PT('P7.1', _i, _j, [_i.subs({x: 1, y: -1}), _j.subs({x: 1, y: -1})]); _f = 1500 + 30*x + 45*y + R(2, 100)*x*y; PT('P7.2', *[[diff(_f, v).subs({x: 200, y: 300})] for v in (x, y)])
_Lp, _Kp = symbols('L_ K_', positive=True); _f = 10*_Lp**R(3, 4)*_Kp**R(1, 4); PT('P7.3', *[[simplify(e.subs({_Lp: 16, _Kp: 81}))] for e in (_f, diff(_f, _Lp), diff(_f, _Kp))])
def _clase(f_, p_): D_ = (diff(f_, x, 2)*diff(f_, y, 2) - diff(f_, x, y)**2).subs(p_); return 'silla' if D_ < 0 else 'mín' if diff(f_, x, 2).subs(p_) > 0 else 'máx'
_f = x**2 + y**2 - x*y - 3*x; _c = solve([diff(_f, x), diff(_f, y)], [x, y]); check_true('PT.P7.4.clase', _clase(_f, _c) == 'mín'); PT('P7.4', [_c[x], _c[y]], 'mínimo relativo', [_f.subs(_c)])
_f = x**3 - 12*x + y**3 - 3*y; _c = [{x: u_, y: v_} for u_ in solve(diff(_f, x), x) for v_ in solve(diff(_f, y), y)]; _de = lambda k_: sorted(([c_[x], c_[y]] for c_ in _c if _clase(_f, c_) == k_), reverse=True); PT('P7.5', *[sum(_de(k_), []) for k_ in ('mín', 'máx', 'silla')])
_f = 30*x + 36*y - (x**2 + x*y + 2*y**2); _c = solve([diff(_f, x), diff(_f, y)], [x, y]); check_true('PT.P7.6.clase', _clase(_f, _c) == 'máx'); PT('P7.6', [_c[x], _c[y]], [_f.subs(_c)])
def _lagr(f_, g_): return solve([diff(f_, x) - lam*diff(g_, x), diff(f_, y) - lam*diff(g_, y), g_], [x, y, lam], dict=True)[0]
_f = x*y; _c = _lagr(_f, 2*x + 3*y - 120); PT('P7.7', [_c[x], _c[y], _c[lam]], [_f.subs(_c)]); _f = 2*x**2 + y**2; _c = _lagr(_f, x + y - 90); PT('P7.8', [_c[x], _c[y], _c[lam]], [_f.subs(_c)])
_U = _Lp**R(3, 10)*_Kp**R(7, 10); _k = solve(3*_Kp - 3*_Lp, _Kp)[0]; check_true('PT.P7.9.cociente', simplify(diff(_U, _Lp)/diff(_U, _Kp) - R(3, 7)*_Kp/_Lp) == 0); _l = solve(3*_Lp + 7*_k - 1000, _Lp)[0]; PT('P7.9', [_l, _k.subs(_Lp, _l), simplify(diff(_U, _Lp).subs({_Lp: _l, _Kp: _k.subs(_Lp, _l)})/3)])
_X, _Y = [2, 4, 6, 8], [4, 7, 8, 11]; _b = R(4*sum(u_*v_ for u_, v_ in zip(_X, _Y)) - sum(_X)*sum(_Y), 4*sum(u_*u_ for u_ in _X) - sum(_X)**2); PT('P7.10', R(sum(_Y), 4) - _b*R(sum(_X), 4) + _b*x)
# Tema 8
_A, _B = Matrix([[1, -2], [3, 0]]), Matrix([[4, 1], [-1, 2]]); PT('P8.1', list(2*_A - _B), list(_A*_B)); check_true('PT.P8.2.igual', (_A*_B).T == _B.T*_A.T != _A.T*_B.T); PT('P8.2', list((_A*_B).T), list(_A.T*_B.T))
_A, _b = Matrix([[2, 1, -1], [1, -1, 2], [3, 2, 1]]), Matrix([3, 5, 10]); PT('P8.3', list(_A.LUsolve(_b))); PT('P8.8', [_A.det(), _col(_A, 0, _b).det()], [_col(_A, 0, _b).det()/_A.det()])
_A, _b = Matrix([[1, 2, -1], [2, 4, -2], [1, -1, 1]]), Matrix([4, 8, 1]); _n = lambda A_, b_: 'Ninguna' if A_.rank() < A_.row_join(b_).rank() else 'Una' if A_.rank() == A_.cols else 'Infinitas'
_c = solve([x + 2*y - 3*t - 4, x - y + 3*t - 1], [x, y]); PT('P8.4', _n(_A, _b), [_c[x].subs(t, 0), _c[x].coeff(t), _c[y].subs(t, 0), _c[y].coeff(t)]); PT('P8.5', _n(Matrix([[1, 1], [2, 2]]), Matrix([3, 7])))
_A = Matrix([[1, 2, 1], [2, 1, 0], [1, -1, 2]]); PT('P8.6', [_A.det()], 'Sí' if _A.det() != 0 else 'No'); PT('P8.7', list(Matrix([[4, 7], [2, 6]]).inv()))
# Mock exam 1
_f = 3*x**2 + 5*x - 2; PT('SIM1.1', sorted(solve(_f, x), reverse=True), [sum(3*j - 1 for j in range(1, 5))]); _f = x**4 - 4*x**2; PT('SIM1.2', _sim(_f), [_f.subs(x, 0)], sorted(solve(_f, x))); PT('SIM1.3', [limit((x**2 + 3*x + 2)/(x + 1), x, -1)], [limit((4*x**3 - x)/(2*x**3 + 7*x**2), x, oo)])
_f = (x**2 - 1)/(x - 1); _i, _j = (limit(_f, x, 1, s_) for s_ in '+-'); PT('SIM1.4', [_i], 'Sí' if _f.subs(x, 1) == _i else 'No', 'evitable' if _i == _j and _i.is_finite else 'de salto' if _i.is_finite and _j.is_finite else 'infinita')
PT('SIM1.5', diff(2*_xp**5 + 3/_xp - 4*sqrt(_xp), _xp), diff((3*x**2 - 1)*(x + 4), x), diff((3*x - 2)/(x + 2), x)); PT('SIM1.6', diff((3*x**2 + 1)**4, x))
def _estudio(i, f_, orden):
    """Growth, relative extremes, concavity and inflection of a cubic, in the order of its lines."""
    c_, k_ = _crit(f_), solve(diff(f_, x, 2), x); d1 = [sign(diff(f_, x).subs(x, v)) for v in (c_[0] - 1, k_[0], c_[1] + 1)]; d2 = [sign(diff(f_, x, 2).subs(x, v)) for v in (k_[0] - 1, k_[0] + 1)]
    check_true(f'PT.{i}.signos', [d1, d2] == orden and c_[0] < k_[0] < c_[1]); mx, mn = (c_[0], c_[1]) if d1[0] > 0 else (c_[1], c_[0]); PT(i, c_, c_, _F(f_, mx), _F(f_, mn), k_, k_, _F(f_, k_[0]))
_estudio('SIM1.7', x**3 - 3*x**2 - 9*x + 5, [[1, -1, 1], [-1, 1]])   # grows outside (−1, 3); concave down, then up
_f = (180 - 3*q)*q - (q**2 + 20*q + 800); _c = solve(diff(_f, q), q)[0]; PT('SIM1.8', expand(_f), [_c, 180 - 3*_c], [_f.subs(q, _c)], [diff(_f, q, 2)])
_f = integrate(R(4, 10)*q + 10, q) + 300; PT('SIM1.9', (4*x**3 + 2*x - 5/x + exp(x),), (x**2*(x**3 + 2)**4,), _f, [_f.subs(q, 30)]); PT('SIM1.10', [integrate(3*x**2 + 1, (x, 0, 2))], [integrate(4*x - x**2, (x, *sorted(solve(4*x - x**2, x))))])
# Mock exam 2
_f = 2*x**2 + 3*x - 2; PT('SIM2.1', sorted(solve(_f, x), reverse=True), [sum(4*j - 3 for j in range(1, 7))]); _f = x**3 - 9*x; PT('SIM2.2', _sim(_f), [_f.subs(x, 0)], sorted(solve(_f, x))); PT('SIM2.3', [limit((x**2 - 3*x - 10)/(x - 5), x, 5)], [limit((2*x**2 + 5)/(6*x**2 - x + 3), x, oo)])
PT('SIM2.4', diff(_xp**6 - 7/_xp + 8*sqrt(_xp), _xp), diff((2*x**2 - 3)*(x + 5), x), diff((x + 4)/(2*x - 1), x)); _estudio('SIM2.5', -x**3 + 3*x**2 + 9*x - 2, [[-1, 1, -1], [1, -1]])   # falls outside (−1, 3); concave up, then down
_f = (300 - 4*q)*q - (2*q**2 + 60*q + 1500); _c = solve(diff(_f, q), q)[0]; PT('SIM2.6', expand(_f), [_c, 300 - 4*_c], [_f.subs(q, _c)], [diff(_f, q, 2)])
_f = integrate(R(8, 10)*q + 6, q) + 400; PT('SIM2.7', (9*x**2 - 6*x + 2/x - exp(x),), (x*(x**2 - 4)**5,), _f, [_f.subs(q, 25)]); PT('SIM2.8', [integrate(4*x - 1, (x, 1, 4))], [Abs(integrate(x**2 - 3*x, (x, *sorted(solve(x**2 - 3*x, x)))))])
_q0 = solve(50 - R(1, 2)*q - (10 + R(1, 2)*q), q)[0]; _p0 = 50 - _q0/2; PT('SIM2.9', [_q0, _p0], [integrate(50 - R(1, 2)*q - _p0, (q, 0, _q0))], [integrate(_p0 - (10 + R(1, 2)*q), (q, 0, _q0))])
_g = x**2*y**3 + 5*x*y - 2*x; _f = x**2 + 2*y**2 - 2*x*y - 2*x + 4*y; _c = solve([diff(_f, x), diff(_f, y)], [x, y]); _l = _lagr(x*y, 3*x + 2*y - 120); PT('SIM2.10', [diff(_g, v).subs({x: 2, y: 1}) for v in (x, y)], [_c[x], _c[y]], {'mín': 'mínimo relativo', 'máx': 'máximo relativo', 'silla': 'punto de silla'}[_clase(_f, _c)], [_l[x], _l[y], _l[lam]])
_A, _b = Matrix([[1, 1, 1], [1, -1, 2], [2, 1, -1]]), Matrix([9, 7, 3]); _d = [_col(_A, j, _b).det() for j in range(3)]; PT('SIM2.11', [_A.det()], _d, [v/_A.det() for v in _d]); PT('SIM2.12', list(Matrix([[2, 1], [5, 3]]).inv()))
check_true('PT.todos', _vistos == set(_ts) and len(_ts) == 102, sorted(set(_ts) ^ _vistos))

# ───────────────────────── report ─────────────────────────
fails = [r for r in results if not r[1]]
for rid, ok, got, exp_, note in results:
    if not ok:
        print(f'FAIL {rid}: got {got}  expected {exp_}  {note}')
print(f'\n{len(results) - len(fails)}/{len(results)} checks passed')
sys.exit(1 if fails else 0)
