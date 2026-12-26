"""Exact finite rational tensor experiments; not an implementation of research asymptotic bounds."""
from fractions import Fraction
from math import gcd
from functools import reduce
from .adeles import rational, profile, pnorm, factors


def _prime(p):
    if type(p) is not int or p < 2 or factors(p) != {p: 1}:
        raise ValueError("prime required")
    return p


def _values(xs, size):
    xs = tuple(xs)
    if len(xs) != size:
        raise ValueError(f"expected {size} coefficients")
    return tuple(map(rational, xs))


def _rank2(rows, p=None):
    """Rank of two equal-length rows via all 2x2 minors."""
    a, b = rows
    if p is not None:
        a, b = tuple(x % p for x in a), tuple(x % p for x in b)
    if not any(a) and not any(b):
        return 0
    for j in range(len(a)):
        for k in range(j + 1, len(a)):
            d = a[j] * b[k] - a[k] * b[j]
            if (d if p is None else d % p):
                return 2
    return 1


def residue(q, p):
    """Reduce a rational in Z_p modulo p; nonintegral values have no residue."""
    p = _prime(p)
    q = rational(q)
    if q.denominator % p == 0:
        raise ValueError("coefficient not p-integral")
    return q.numerator * pow(q.denominator, -1, p) % p


def matrix_profile(xs, p):
    """A 2x2 rational matrix in row-major order."""
    a, b, c, d = _values(xs, 4)
    p = _prime(p)
    det = a*d - b*c
    rank = _rank2(((a,b),(c,d)))
    integral = all(x.denominator % p != 0 for x in (a,b,c,d))
    reduced = tuple(residue(x,p) for x in (a,b,c,d)) if integral else None
    local_rank = _rank2((reduced[:2],reduced[2:]),p) if integral else None
    return dict(det=det, rank=rank, integral=integral, reduced=reduced,
                local_rank=local_rank, det_norm=pnorm(det,p))


def flattenings(xs):
    """Rows indexed by one binary index; columns by the other two, lexicographically."""
    xs = _values(xs,8)
    return tuple(tuple(tuple(xs[4*i+2*j+k] for i in range(2) for j in range(2)
                             for k in range(2) if (i,j,k)[axis]==r)
                       for r in range(2)) for axis in range(3))


def cut_profile(xs,p):
    xs = _values(xs,8)
    p = _prime(p)
    if any(x.denominator != 1 for x in xs):
        raise ValueError("integer tensor required for this laboratory")
    fs = flattenings(xs)
    return dict(ranks=tuple(_rank2(f) for f in fs), local_ranks=tuple(_rank2(f,p) for f in fs),
                reduced=tuple(int(x)%p for x in xs))


def height_profile(coefficients, scalar=1):
    """Multiplicative projective height in a fixed rational coordinate basis."""
    xs = tuple(coefficients)
    if not xs or any(type(x) is not int for x in xs):
        raise ValueError("nonempty integer coefficient vector required")
    s = rational(scalar)
    if not s or not any(xs):
        return None
    g = reduce(gcd, xs, 0)
    primitive = tuple(x//g for x in xs)
    content = s*g
    real = abs(s)*max(map(abs,xs))
    places = profile(content)
    finite = Fraction(1)
    for _,_,norm in places:
        finite *= norm
    return dict(content=content, primitive=primitive, real=real, places=places,
                finite=finite, height=real*finite)


def error_profile(m,e,p,k,tolerance=Fraction(1,10)):
    """T=m(|000>+|111>); S=T+e|000>; exact squared real and absolute local error."""
    p = _prime(p)
    tolerance = rational(tolerance)
    if any(type(x) is not int for x in (m,e,k)) or m<=0 or k<1 or tolerance<0:
        raise ValueError("positive target scale and precision, integer error and nonnegative tolerance required")
    relative_squared = Fraction(e*e,2*m*m)
    norm = pnorm(e,p)
    modulus = p**k
    real_ok = relative_squared <= tolerance*tolerance
    local_ok = e % modulus == 0
    return dict(relative_squared=relative_squared, local_norm=norm, modulus=modulus,
                real_ok=real_ok, local_ok=local_ok, both=real_ok and local_ok)
