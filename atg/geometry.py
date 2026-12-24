"""ATG-03: planar finite-site geometry (bounded floating-point experiments).

A segment of length L has perimeter 2L in the Cauchy formula.
The normalized mean width is half this generalized perimeter.
"""
from math import cos, sin, pi, hypot, log2, isfinite


def _points(points):
    pts = tuple((float(x), float(y)) for x, y in points)
    if not pts or not all(isfinite(v) for p in pts for v in p):
        raise ValueError("at least one finite planar point is required")
    return pts


def _finite(*values):
    if not all(isfinite(x) for x in values):
        raise ValueError("finite numeric parameters required")


def support(points, theta):
    """Support value along a unit direction, angle in radians."""
    pts = _points(points)
    _finite(theta)
    c, s = cos(theta), sin(theta)
    return max(x*c + y*s for x, y in pts)


def directional_width(points, theta):
    pts = _points(points)
    _finite(theta)
    c, s = cos(theta), sin(theta)
    projs = [x*c + y*s for x, y in pts]
    return max(projs) - min(projs)


def convex_hull(points):
    """Counterclockwise extreme vertices; one point or two endpoints if degenerate."""
    pts = sorted(set(_points(points)))
    if len(pts) < 2:
        return pts

    def cross(a, b, c):
        return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])

    def chain(seq):
        out = []
        for p in seq:
            while len(out) >= 2 and cross(out[-2], out[-1], p) <= 0:
                out.pop()
            out.append(p)
        return out

    return chain(pts)[:-1] + chain(reversed(pts))[:-1]


def perimeter(points):
    """Generalized perimeter: zero for a point, twice length for a segment."""
    hull = convex_hull(points)
    return sum(hypot(b[0]-a[0], b[1]-a[1])
               for a, b in zip(hull, hull[1:]+hull[:1]))


def mean_width(points):
    """Ordinary directional average, via the planar perimeter identity."""
    return perimeter(points)/pi


def normalized_width(points):
    """Mean width normalized to give a segment its length."""
    return perimeter(points)/2


def sampled_mean_width(points, samples=128):
    pts = _points(points)
    if type(samples) is not int or samples < 1:
        raise ValueError("positive integer sample count required")
    return sum(directional_width(pts, (k+0.5)*pi/samples)
               for k in range(samples))/samples


def transform(points, scale=1, theta=0, translation=(0, 0)):
    pts = _points(points)
    tx, ty = translation
    _finite(scale, theta, tx, ty)
    if scale < 0:
        raise ValueError("nonnegative scale required")
    c, s = cos(theta), sin(theta)
    return [(scale*(x*c-y*s)+tx, scale*(x*s+y*c)+ty) for x, y in pts]


def shared_index_price(points, dimension, copies=1):
    """Only the shared diagonal index and independent tensor-power copies."""
    if type(dimension) is not int or dimension < 1 or type(copies) is not int or copies < 1:
        raise ValueError("positive integer dimension and copies required")
    return copies * normalized_width(points) * log2(dimension)
