"""Exact arithmetic-operation counts and finite bilinear examples."""
from fractions import Fraction


def _ints(*xs):
    if any(type(x) is not int for x in xs):
        raise ValueError("integer inputs required")


def growth(n):
    """Counts for one, two and three independent length-n loops."""
    _ints(n)
    if n < 1:
        raise ValueError("positive size required")
    return tuple((n**k,(2*n)**k,2**k) for k in (1,2,3))


def _matrix(xs):
    xs=tuple(xs)
    if len(xs)!=4:
        raise ValueError("four entries required")
    _ints(*xs)
    return xs


def multiply(a,b):
    """Classical and Strassen 2x2 multiplication; no skipped zero operations."""
    a,b=_matrix(a),_matrix(b)
    x,y,z,w=a
    e,f,g,h=b
    ordinary=(x*e+y*g,x*f+y*h,z*e+w*g,z*f+w*h)
    m=((x+w)*(e+h),(z+w)*e,x*(f-h),w*(g-e),(x+y)*h,
       (z-x)*(e+f),(y-w)*(g+h))
    u,v,r,s,t,j,k=m
    fast=(u+s-t+k,r+t,v+s,u-v+r+j)
    return dict(ordinary=ordinary,fast=fast,products=m,
                classical_muls=8,classical_adds=4,strassen_muls=7,strassen_adds=18)


def recursive_counts(k):
    """Full recursion, no cutoff, powers of two; adds/subtractions counted separately."""
    _ints(k)
    if k<0:
        raise ValueError("nonnegative recursion depth required")
    n=2**k
    cm=n**3
    ca=n*n*(n-1)
    sm=7**k
    sa=6*(7**k-4**k)
    return dict(n=n,classical_muls=cm,classical_adds=ca,strassen_muls=sm,
                strassen_adds=sa,classical_total=cm+ca,strassen_total=sm+sa)


def bilinear(c,x,y):
    """Exact rank and outer-product decomposition of x^T C y for a 2x2 C over Q."""
    c=_matrix(c)
    x,y=tuple(x),tuple(y)
    if len(x)!=2 or len(y)!=2:
        raise ValueError("two vector coordinates required")
    _ints(*x,*y)
    a,b,d,e=c
    det=a*e-b*d
    rank=2 if det else 1 if any(c) else 0
    terms=[]
    if rank==2:
        terms=[((a,d),(1,0)),((b,e),(0,1))]
    elif rank==1:
        i=next(i for i,v in enumerate(c) if v)
        row,col=divmod(i,2)
        u=(c[col],c[2+col])
        v=tuple(Fraction(c[2*row+j],c[i]) for j in range(2))
        terms=[(u,v)]
    products=tuple(sum(a*b for a,b in zip(x,u))*sum(a*b for a,b in zip(y,v)) for u,v in terms)
    value=sum(x[i]*c[2*i+j]*y[j] for i in range(2) for j in range(2))
    return dict(rank=rank,det=det,nonzero=sum(v!=0 for v in c),terms=tuple(terms),
                products=products,value=value,reconstructed=sum(products))
