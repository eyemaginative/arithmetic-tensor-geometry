"""Finite real series and numerical complex zeta experiments; not proof of RH."""
import cmath
import math


def _integer(x, lo, hi):
    if type(x) is not int or not lo <= x <= hi:
        raise ValueError(f"integer required ({lo} to {hi})")
    return x


def zeta_sum(s, n):
    """Real s=2..6, partial sum and integral-test truncation bounds."""
    _integer(s, 2, 6)
    _integer(n, 1, 1000)
    partial = math.fsum(k**(-s) for k in range(1, n+1))
    low = (n+1)**(1-s)/(s-1)
    high = n**(1-s)/(s-1)
    return dict(partial=partial, tail_low=low, tail_high=high,
                lower=partial+low, upper=partial+high)


def primes(limit):
    _integer(limit, 2, 200)
    return tuple(p for p in range(2, limit+1)
                 if all(p%d for d in range(2, math.isqrt(p)+1)))


def prime_product(s, limit):
    """Product over primes <= limit. Missing smooth-complement terms have n>limit."""
    _integer(s, 2, 6)
    ps = primes(limit)
    product = math.prod(1/(1-p**(-s)) for p in ps)
    tail = limit**(1-s)/(s-1)
    return dict(primes=ps, product=product, tail=tail, upper=product+tail,
                partial=zeta_sum(s, limit)['partial'])


def character(q, n):
    """Real nonprincipal characters modulo 3 or 4."""
    if type(q) is not int or q not in (3, 4) or type(n) is not int:
        raise ValueError("modulus 3 or 4 and integer n required")
    return (0, 1, -1)[n%3] if q == 3 else (0, 1, 0, -1)[n%4]


def dirichlet_l(q, s, blocks):
    """Complete periods; alternating sequence after zero terms are removed."""
    character(q, 0)
    _integer(s, 1, 6)
    _integer(blocks, 1, 200)
    partial = math.fsum((q*j+1)**(-s)-(q*j+q-1)**(-s)
                        for j in range(blocks))
    bound = (q*blocks+1)**(-s)
    reference = (math.pi/(3*math.sqrt(3)) if q==3 else math.pi/4) if s==1 else None
    return dict(partial=partial, tail_bound=bound, upper=partial+bound,
                reference=reference, residues=tuple(character(q,n) for n in range(q)))


def complex_zeta(sigma, t, depth=64):
    """Euler-transformed eta quotient in a deliberately bounded open strip.

    Depth comparison is a convergence diagnostic, not a certified error bound.
    """
    if (type(sigma) not in (int,float) or type(t) not in (int,float)
            or not math.isfinite(sigma) or not math.isfinite(t)
            or not 0.1 <= sigma <= 0.9 or not 0 <= t <= 25):
        raise ValueError("require 0.1 <= sigma <= 0.9 and 0 <= t <= 25")
    if depth not in (24,32,48,64) or type(depth) is not int:
        raise ValueError("depth must be 24, 32, 48 or 64")
    s=complex(sigma,t)
    row=[cmath.exp(-s*math.log(n)) for n in range(1,depth+1)]
    eta=0j
    for k in range(depth):
        eta += row[0]*2**(-k-1)
        row=[a-b for a,b in zip(row,row[1:])]
    return eta/(1-cmath.exp((1-s)*math.log(2)))


def critical_probe(sigma, t, depth=64):
    value=complex_zeta(sigma,t,depth)
    coarse=complex_zeta(sigma,t,{24:24,32:24,48:32,64:48}[depth])
    # At the smallest depth, no smaller supported depth exists.
    return dict(value=value, magnitude=abs(value),
                change=None if depth==24 else abs(value-coarse),
                samples=tuple((i/20,abs(complex_zeta(i/20,t,depth))) for i in range(2,19)))
