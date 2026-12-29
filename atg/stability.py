"""Exact finite modular approximation and stability experiments."""
from fractions import Fraction
from .arithmetic_tensors import _prime


def _ints(*xs):
    if any(type(x) is not int for x in xs):
        raise ValueError("integer inputs required")


def _v(n, p):
    if n == 0:
        return None  # infinity
    v = 0
    while n % p == 0:
        n //= p
        v += 1
    return v


def _valuation(x, p):
    x = Fraction(x)
    return None if not x else _v(x.numerator, p) - _v(x.denominator, p)


def _norm(x, p):
    v = _valuation(x, p)
    return Fraction(0) if v is None else Fraction(p) ** (-v)


def _modulus(p, k):
    _prime(p)
    _ints(k)
    if k < 1:
        raise ValueError("positive precision required")
    return p ** k


def nearest_congruent(t, r, p, k):
    """Nearest integer x to t with x=r modulo p^k; ties choose smaller."""
    _ints(t, r)
    m = _modulus(p, k)
    lo = t - (t-r) % m
    hi = lo + m
    tie = t-lo == hi-t
    x = lo if t-lo <= hi-t else hi
    return dict(modulus=m, residue=r % m, lower=lo, upper=hi,
                nearest=x, error=abs(x-t), tie=tie)


def determinant_stability(a, e, p, k):
    """B=A+p^k E with integer 2x2 matrices in row-major order."""
    a, e = tuple(a), tuple(e)
    if len(a) != 4 or len(e) != 4:
        raise ValueError("two four-entry matrices required")
    _ints(*a, *e)
    m = _modulus(p, k)
    b = tuple(x+m*y for x,y in zip(a,e))
    def det(x):
        return x[0]*x[3]-x[1]*x[2]
    da, db = det(a), det(b)
    va, vb = _v(da,p), _v(db,p)
    return dict(matrix=b, det_a=da, det_b=db, delta=db-da,
                valuation_a=va, valuation_b=vb, certificate=va is not None and k>va,
                stable=va==vb, congruent=(db-da)%m==0)


def inverse_sensitivity(a, h, d, p):
    """x=a/d, y=(a+h)/d; compare scalar inverses (when defined)."""
    _prime(p)
    _ints(a,h,d)
    if d <= 0:
        raise ValueError("positive denominator required")
    x, y, step = Fraction(a,d), Fraction(a+h,d), Fraction(h,d)
    relative = _norm(step/x,p) if x else None
    certificate = relative is not None and relative < 1
    result = dict(x=x,y=y,real_input=abs(step),local_relative=relative,
                  certificate=certificate,real_inverse=None,local_inverse=None,
                  norm_x=None,norm_y=None)
    if x:
        result["norm_x"] = _norm(1/x,p)
    if y:
        result["norm_y"] = _norm(1/y,p)
    if x and y:
        delta = 1/y-1/x
        result.update(real_inverse=abs(delta),local_inverse=_norm(delta,p))
    return result


def repeated_error(c, e0, delta, p, n):
    """e_(j+1)=c e_j+delta over integers; exact real and local bounds."""
    _prime(p)
    _ints(c,e0,delta,n)
    if n < 0:
        raise ValueError("nonnegative step count required")
    e, real, local = e0, abs(e0), _norm(e0,p)
    nc, nd = _norm(c,p), _norm(delta,p)
    rows = []
    for j in range(n+1):
        rows.append((j,e,abs(e),real,_norm(e,p),local))
        e, real, local = c*e+delta, abs(c)*real+abs(delta), max(nc*local,nd)
    return tuple(rows)
