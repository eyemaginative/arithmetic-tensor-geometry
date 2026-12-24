"""ATG-02: exact integer/rational demonstrations over Q. MIT."""
from fractions import Fraction
from itertools import product


def _matrix(a):
    if not a or not a[0] or any(len(r) != len(a[0]) for r in a):
        raise ValueError("nonempty rectangular matrix required")
    if any(type(v) not in (int, Fraction) for r in a for v in r):
        raise ValueError("integer or Fraction coefficients required")
    return a


def matmul(a, b):
    a, b = _matrix(a), _matrix(b)
    if len(a[0]) != len(b):
        raise ValueError("contracted dimensions must agree")
    return [[sum(x*y for x,y in zip(r,c)) for c in zip(*b)] for r in a]


def rank_q(a):
    """Exact matrix rank by rational elimination, not tensor rank."""
    a = [[Fraction(v) for v in r] for r in _matrix(a)]
    rank = 0
    for j in range(len(a[0])):
        pivot = next((i for i in range(rank,len(a)) if a[i][j]), None)
        if pivot is None:
            continue
        a[rank],a[pivot] = a[pivot],a[rank]
        v = a[rank][j]
        a[rank] = [x/v for x in a[rank]]
        for i in range(rank+1,len(a)):
            v = a[i][j]
            a[i] = [x-v*y for x,y in zip(a[i],a[rank])]
        rank += 1
        if rank == len(a): break
    return rank


def diagonal2():
    return {k:int(k[0]==k[1]==k[2]) for k in product(range(2),repeat=3)}


def _tensor(t):
    if set(t) != set(product(range(2),repeat=3)) or any(type(v) not in (int,Fraction) for v in t.values()):
        raise ValueError("complete 2 x 2 x 2 rational tensor required")
    return t


def local_transform(t, a, b, c):
    """(A tensor B tensor C) T; 2x2 maps acting on three factors."""
    _tensor(t)
    for m in (a,b,c):
        _matrix(m)
        if len(m)!=2 or len(m[0])!=2: raise ValueError("2 x 2 maps required")
    return {(i,j,k):sum(a[i][p]*b[j][q]*c[k][r]*t[p,q,r]
        for p,q,r in product(range(2),repeat=3)) for i,j,k in product(range(2),repeat=3)}


def flatten(t, axis):
    _tensor(t)
    if type(axis) is not int or axis not in (0,1,2): raise ValueError("axis must be 0, 1 or 2")
    others = [a for a in range(3) if a!=axis]
    def value(i,j,k):
        key=[0,0,0];key[axis]=i;key[others[0]]=j;key[others[1]]=k
        return t[tuple(key)]
    return [[value(i,j,k) for j,k in product(range(2),repeat=2)] for i in range(2)]


def flatten_ranks(t):
    return tuple(rank_q(flatten(t,a)) for a in range(3))
