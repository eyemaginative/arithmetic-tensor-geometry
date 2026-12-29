"""ATG-01 teaching functions. Python 3.10+, standard library only."""
from math import hypot, log2, isfinite
from itertools import product

def outer(u, v):
    """Materialize the right factor once so iterators work on every row."""
    v = tuple(v)
    return [[a*b for b in v] for a in u]

def diagonal_coefficients(d, order=3):
    if type(d) is not int or d < 1 or type(order) is not int or order < 2:
        raise ValueError('positive integer d and order >= 2 required')
    return {idx: int(len(set(idx)) == 1) for idx in product(range(d), repeat=order)}

def contract_shared(*vectors):
    if len(vectors) < 2 or not vectors[0] or any(len(v) != len(vectors[0]) for v in vectors):
        raise ValueError('at least two nonempty vectors of equal dimension required')
    from math import prod
    return sum(prod(values) for values in zip(*vectors))

def geometric_price(x, y, d, n=1):
    """A=(0,0), B=(1,0), C=(x,y), including degenerate collinear cases."""
    if not all(isfinite(v) for v in (x,y)) or type(d) is not int or d < 1 or type(n) is not int or n < 1:
        raise ValueError('finite coordinates and positive integer d,n required')
    delta = (1 + hypot(x,y) + hypot(1-x,y))/2
    return delta, n*delta*log2(d)

if __name__ == '__main__':
    from math import sqrt, isclose
    assert outer([2,3],[4,5]) == [[8,10],[12,15]]
    assert outer([0,0],[4,5]) == [[0,0],[0,0]]
    for d in range(1,5):
        D = diagonal_coefficients(d)
        assert len(D) == d**3 and sum(D.values()) == d
    assert contract_shared([1,2],[3,4],[5,6]) == 63
    assert contract_shared([1,-2],[3,4],[5,6]) == -33
    assert isclose(geometric_price(.5,sqrt(3)/2,8,2)[1],9)
    assert geometric_price(.5,0,2) == (1,1)
    assert geometric_price(2,0,2) == (2,2)
    assert geometric_price(.5,1,1)[1] == 0
    assert isclose(geometric_price(.3,.7,4,3)[1],3*geometric_price(.3,.7,4)[1])
    try: geometric_price(0,0,0)
    except ValueError: pass
    else: raise AssertionError('invalid dimension accepted')
    print('PASS: ATG-01 outer product, shared tensor, contraction, geometric price, and input validation')
    print('Example:', geometric_price(.5,sqrt(3)/2,8,2))
