"""Exact introductory arithmetic in selected real quadratic fields."""
from dataclasses import dataclass
from fractions import Fraction

RADICANDS = (2, 3, 5, 7)
PRIMES = (2, 3, 5, 7, 11, 13, 17, 19)


def validate_d(d):
    if type(d) is not int or d not in RADICANDS:
        raise ValueError("radicand must be 2, 3, 5 or 7")


@dataclass(frozen=True)
class Quadratic:
    """Represent a + b sqrt(d), with exact rational coefficients."""
    d: int
    a: Fraction
    b: Fraction

    def __post_init__(self):
        validate_d(self.d)
        for key in ("a", "b"):
            value = getattr(self, key)
            if not isinstance(value, (int, Fraction)) or isinstance(value, bool):
                raise TypeError("coefficients must be integers or Fractions")
            object.__setattr__(self, key, Fraction(value))

    def _same(self, z):
        if not isinstance(z, Quadratic) or z.d != self.d:
            raise ValueError("operands must belong to the same field")

    def __add__(self, z):
        self._same(z)
        return Quadratic(self.d, self.a + z.a, self.b + z.b)

    def __sub__(self, z):
        self._same(z)
        return Quadratic(self.d, self.a - z.a, self.b - z.b)

    def __mul__(self, z):
        self._same(z)
        return Quadratic(self.d, self.a*z.a + self.d*self.b*z.b,
                         self.a*z.b + self.b*z.a)

    def conjugate(self):
        return Quadratic(self.d, self.a, -self.b)

    def trace(self):
        return 2*self.a

    def norm(self):
        return self.a*self.a - self.d*self.b*self.b

    def inverse(self):
        n = self.norm()
        if not n:
            raise ZeroDivisionError("zero has no inverse")
        return Quadratic(self.d, self.a/n, -self.b/n)

    def __truediv__(self, z):
        self._same(z)
        return self*z.inverse()

    def minimal_polynomial(self):
        """Coefficients in descending order, monic over Q."""
        if not self.b:
            return (Fraction(1), -self.a)
        return (Fraction(1), -self.trace(), self.norm())


def norm_one_point(d, t):
    """Rational point from the line y=t(x+1) through (-1, 0).
    The missing point (-1, 0) is the base point; t is finite rational.
    """
    validate_d(d)
    if not isinstance(t, (int, Fraction)) or isinstance(t, bool):
        raise TypeError("t must be exact rational")
    t = Fraction(t)
    q = d*t*t
    return Quadratic(d, (1+q)/(1-q), 2*t/(1-q))


def residue_experiment(d, p):
    """Roots of X²-d and solutions of x²-dy²=1 over F_p."""
    validate_d(d)
    if type(p) is not int or p not in PRIMES:
        raise ValueError("choose a supported prime")
    roots = tuple(x for x in range(p) if (x*x-d) % p == 0)
    points = tuple((x,y) for x in range(p) for y in range(p)
                   if (x*x-d*y*y-1) % p == 0)
    return roots, points
