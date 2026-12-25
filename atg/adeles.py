"""Exact finite demonstrations of rational places, adeles and approximation."""
from fractions import Fraction
from math import gcd


def rational(x):
    if not isinstance(x, (int, Fraction)) or isinstance(x, bool):
        raise TypeError("exact rational required")
    return Fraction(x)


def factors(n):
    if type(n) is not int or n < 1:
        raise ValueError("positive integer required")
    result = {}
    p = 2
    while p*p <= n:
        while n % p == 0:
            result[p] = result.get(p, 0)+1
            n //= p
        p = 3 if p == 2 else p+2
    if n > 1:
        result[n] = 1
    return result


def profile(q):
    """Finite support of valuations at all primes of a nonzero rational."""
    q = rational(q)
    if not q:
        raise ValueError("product formula requires a nonzero rational")
    n, d = factors(abs(q.numerator)), factors(q.denominator)
    return tuple((p, n.get(p,0)-d.get(p,0), Fraction(p)**(d.get(p,0)-n.get(p,0)))
                 for p in sorted(n.keys() | d.keys()))


def pnorm(q, p):
    q = rational(q)
    if type(p) is not int or p < 2 or factors(p) != {p:1}:
        raise ValueError("prime required")
    if not q:
        return Fraction(0)
    return dict((r,val) for r,_,val in profile(q)).get(p,Fraction(1))


def product_formula(q):
    q = rational(q)
    rows = profile(q)
    result = abs(q)
    for _,_,norm in rows:
        result *= norm
    return result


def tuple_profile(real, at2, at3, tail):
    """Adeles with rational coordinates at infinity, 2, 3 and constant 0/1 tail."""
    real, at2, at3 = map(rational,(real,at2,at3))
    if type(tail) is not int or tail not in (0,1):
        raise ValueError("tail must be 0 or 1")
    n2,n3 = pnorm(at2,2),pnorm(at3,3)
    idele = bool(tail and real and at2 and at3)
    return {"nonintegral":tuple(p for p,n in ((2,n2),(3,n3)) if n>1),
            "idele":idele, "diagonal":real==at2==at3==tail,
            "norm_product":abs(real)*n2*n3 if idele else None}


def crt(a,m,b,n):
    """Canonical solution of x=a mod m and x=b mod n for coprime moduli."""
    if any(type(x) is not int for x in (a,m,b,n)) or m<2 or n<2 or gcd(m,n)!=1:
        raise ValueError("integer residues and coprime moduli >=2 required")
    t = ((b-a)*pow(m,-1,n)) % n
    return (a+m*t)%(m*n),m*n


def approximation(target,k,a=5,b=4):
    """Real approximation subject to fixed local residues modulo 8 and 9.
    Choose an unreduced denominator d=1+72k and nearest numerator n=r mod 72.
    """
    target=rational(target)
    if type(k) is not int or k<0:
        raise ValueError("nonnegative integer multiplier required")
    r,M=crt(a,8,b,9)
    d=1+M*k
    j=((target*d-r)/M+Fraction(1,2)).__floor__()
    numerator=r+M*j
    value=Fraction(numerator,d)
    return {"numerator":numerator,"denominator":d,"value":value,
            "error":abs(value-target),"bound":Fraction(M,2*d),
            "residue8":(numerator*pow(d,-1,8))%8,
            "residue9":(numerator*pow(d,-1,9))%9}
