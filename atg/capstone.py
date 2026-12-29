"""ATG-12. Exact experiments with a single integral tensor family."""
from fractions import Fraction
from math import gcd, prod

from .arithmetic_tensors import cut_profile, height_profile
from .numberfields import Quadratic

PRIMES = (2, 3, 5, 7, 11, 13)


def _check(x, lo, hi):
    if type(x) is not int or not lo <= x <= hi:
        raise ValueError(f"expected an integer from {lo} to {hi}")
    return x


def _prime(p):
    if type(p) is not int or p not in PRIMES:
        raise ValueError("choose a listed prime through 13")
    return p


def norm_seed(a, b, d):
    """Norm of a+b sqrt(d) in the ATG-05 fields."""
    return int(Quadratic(d, _check(a, -10, 10), _check(b, -10, 10)).norm())


def family(m, p):
    """A direct calculation using the ATG-08 minors, independent of the proof."""
    _check(m, -999, 999)
    _prime(p)
    xs = (1, 0, 0, 1, 0, 0, 0, m)
    result = cut_profile(xs, p)
    return dict(**result, entries=xs, height=int(height_profile(xs)["height"]),
                minor_gcd=abs(m))


def _valuation(m, p):
    if not m:
        return None  # +infinity
    v = 0
    while m % p == 0:
        m //= p
        v += 1
    return v


def perturb(m, p, k, h):
    """Track determinant valuation under one integral change."""
    _check(m, -999, 999)
    _prime(p)
    _check(k, 1, 6)
    _check(h, -99, 99)
    step = p**k
    new = m + step*h
    a, b = _valuation(m, p), _valuation(new, p)
    return dict(new=new, step=step, before=a, after=b, stable=a == b,
                guaranteed=a is not None and k > a, residue=m % p,
                cut=1 if m % p == 0 else 2)


def search(bound, p):
    """Compare every parameter with 1. Count unordered pairs with unequal profiles."""
    _check(bound, 1, 120)
    _prime(p)
    drops = tuple(m for m in range(1, bound+1)
                  if family(m, p)["local_ranks"][0] == 1)
    return dict(drops=drops, witness=(1, drops[0]) if drops else None,
                pairs=len(drops)*(bound-len(drops)))


def _count(n, primes):
    """Inclusion-exclusion over squarefree divisors of the period."""
    terms = [(1, 1)]
    for p in primes:
        terms += [(d*p, -sign) for d, sign in terms]
    return sum(sign*(n//d)**2 for d, sign in terms)


def stacked_rank(m, r, p, sign=1):
    """Rank of the four readings over F_p, computed by all six row minors."""
    _check(m,1,120)
    _check(r,1,120)
    _prime(p)
    if type(sign) is not int or sign not in (-1,1):
        raise ValueError("sign must be +1 or -1")
    rows = ((1,1),(0,m),(1,sign),(0,r))
    for i,(a,b) in enumerate(rows):
        for x,y in rows[i+1:]:
            if (a*y-b*x) % p:
                return 2
    return 1  # the first row never vanishes


def pair_survey(n, cutoff):
    """Uniform ordered pairs in [1,n]^2. Include the diagonal."""
    _check(n, 1, 120)
    _prime(cutoff)
    primes = tuple(p for p in PRIMES if p <= cutoff)
    period = prod(primes)
    density = prod(Fraction(p*p-1, p*p) for p in primes)
    count = _count(n, primes)
    observed = Fraction(count, n*n)
    return dict(primes=primes, period=period, total=n*n, count=count,
                observed=observed, density=density, gap=observed-density,
                complete=n % period == 0, redesign=n*n-(n//2)**2,
                rescued=n*n-(n//2)**2-count)


def pair_rows(n, cutoff):
    """Independent enumeration. Zero denotes no common tested prime."""
    _check(n, 1, 120)
    _prime(cutoff)
    primes = tuple(p for p in PRIMES if p <= cutoff)
    for m in range(1, n+1):
        for r in range(1, n+1):
            g = gcd(m, r)
            yield m, r, next((p for p in primes if g % p == 0), 0)


if __name__ == "__main__":
    import argparse
    import csv
    import sys

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("N", type=int, nargs="?", default=30)
    parser.add_argument("P", type=int, nargs="?", default=5, choices=PRIMES)
    parser.add_argument("--csv", action="store_true", help="write the map to stdout")
    args = parser.parse_args()
    result = pair_survey(args.N, args.P)
    rows = list(pair_rows(args.N, args.P))
    if sum(code == 0 for _, _, code in rows) != result["count"]:
        raise ArithmeticError("enumeration disagrees with inclusion-exclusion")
    if args.csv:
        writer = csv.writer(sys.stdout, lineterminator="\n")
        writer.writerow(("m", "r", "first_common_tested_prime_or_zero"))
        writer.writerows(rows)
    else:
        for key, value in result.items():
            print(key, value)
