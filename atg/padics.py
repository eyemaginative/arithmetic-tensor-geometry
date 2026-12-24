"""Exact finite p-adic experiments. No infinite p-adic field implementation."""
from fractions import Fraction

PRIMES = (2, 3, 5, 7)
RADICANDS = (1, 2, 3, 5, 7)


def _prime(p):
    if type(p) is not int or p not in PRIMES:
        raise ValueError("p must be 2, 3, 5 or 7")


def _depth(k):
    if type(k) is not int or not 1 <= k <= 6:
        raise ValueError("precision must be 1 to 6")


def valuation(n, p):
    """v_p(n) for an integer; None denotes positive infinity at zero."""
    _prime(p)
    if type(n) is not int:
        raise TypeError("integer required")
    if n == 0:
        return None
    n, v = abs(n), 0
    while n % p == 0:
        n //= p
        v += 1
    return v


def rational_valuation(q, p):
    """v_p(q) for exact integers or Fractions."""
    _prime(p)
    if not isinstance(q, (int, Fraction)) or isinstance(q, bool):
        raise TypeError("exact rational required")
    q = Fraction(q)
    if not q:
        return None
    return valuation(q.numerator, p) - valuation(q.denominator, p)


def absolute_value(q, p):
    v = rational_valuation(q, p)
    return Fraction(0) if v is None else Fraction(p) ** (-v)


def distance(x, y, p):
    if any(not isinstance(z, (int, Fraction)) or isinstance(z, bool)
           for z in (x, y)):
        raise TypeError("exact rationals required")
    return absolute_value(x-y, p)


def digit_rows(q, p, k):
    """Finite compatible residues of q in Z_p; least significant digit first.
    Return tuples (level, modulus, canonical residue, new digit).
    """
    _prime(p)
    _depth(k)
    if not isinstance(q, (int, Fraction)) or isinstance(q, bool):
        raise TypeError("exact rational required")
    q = Fraction(q)
    if q.denominator % p == 0:
        raise ValueError("negative valuation: not a p-adic integer")
    r, place, rows = 0, 1, []
    for level in range(1, k+1):
        modulus = place*p
        digit = next(j for j in range(p)
                     if (q.denominator*(r+j*place)-q.numerator) % modulus == 0)
        r += digit*place
        rows.append((level, modulus, r, digit))
        place = modulus
    return tuple(rows)


def residue_groups(x, y, z, p, k):
    """Partitions of the three named integers by equal residue at each level."""
    _prime(p)
    _depth(k)
    if any(type(n) is not int for n in (x,y,z)):
        raise TypeError("integers required")
    levels = []
    for level in range(k+1):
        modulus = p**level
        groups = {}
        for name, n in zip("XYZ", (x,y,z)):
            groups.setdefault(n % modulus, []).append(name)
        levels.append(tuple((r, tuple(names)) for r, names in sorted(groups.items())))
    return tuple(levels)


def lift_rows(d, p, k):
    """All roots of X^2-d modulo p^level, with exact parent-child lifts."""
    _prime(p)
    _depth(k)
    if type(d) is not int or d not in RADICANDS:
        raise ValueError("unsupported radicand")
    previous, modulus, rows = (0,), 1, []
    for level in range(1,k+1):
        next_mod = modulus*p
        roots = tuple(sorted(r+j*modulus for r in previous for j in range(p)
                             if ((r+j*modulus)**2-d) % next_mod == 0))
        rows.append((level, next_mod, roots))
        previous, modulus = roots, next_mod
    return tuple(rows)
