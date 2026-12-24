"""ATG-04 educational cut spectral points, three-site wire-product tensors.

All four dimensions describe independent shared diagonal indices, not arbitrary
tensors. Rank/subrank bounds are not general tensor rank solvers.
"""
from math import log2, inf
from itertools import product


def _positive(*values):
    if not all(type(v) is int and v >= 1 for v in values):
        raise ValueError("positive integer dimensions and copy counts required")


def diagonal_operations(a, b, n=1):
    """Dimensions of direct sum, tensor product, and n-fold power of D_a."""
    _positive(a, b, n)
    return a+b, a*b, a**n


def cut_profile(ab, ac, bc, abc):
    """Flattening ranks across cuts A|BC, B|AC, C|AB of independent wires."""
    _positive(ab, ac, bc, abc)
    return ab*ac*abc, ab*bc*abc, ac*bc*abc


def wire_bounds(ab, ac, bc, abc):
    """Cut lower bound and explicit simple-term upper bound on rank;
    explicit shared-three-site lower bound and cut upper bound on subrank.
    Bounds also apply to the regularized rank/subrank.
    """
    ranks = cut_profile(ab, ac, bc, abc)
    return (max(ranks), ab*ac*bc*abc), (abc, min(ranks))


def compare_cuts(source, target, source_copies=1, target_copies=1):
    """Exact integer cut comparisons for S^m -> T^n."""
    _positive(source_copies, target_copies)
    src, dst = cut_profile(*source), cut_profile(*target)
    return tuple((a**source_copies, b**target_copies, a**source_copies >= b**target_copies)
                 for a,b in zip(src,dst))


def cut_rate_bound(source, target):
    """Necessary upper bound on target copies per source copy; infinity if
    every target flattening rank is 1 (no finite bound from these cuts).
    """
    src, dst = cut_profile(*source), cut_profile(*target)
    return min((log2(a)/log2(b) for a,b in zip(src,dst) if b>1), default=inf)


def direct_sum_profile(a, b):
    a,b=cut_profile(*a),cut_profile(*b)
    return tuple(x+y for x,y in zip(a,b))


def tensor_product_profile(a,b):
    a,b=cut_profile(*a),cut_profile(*b)
    return tuple(x*y for x,y in zip(a,b))


def explicit_wire_entries(ab, ac, bc, abc):
    """Small educational sparse entries; coordinates grouped at A,B,C.
    Use only small dimensions: output has ab*ac*bc*abc nonzero entries.
    """
    _positive(ab,ac,bc,abc)
    return [((i,j,g),(i,k,g),(j,k,g))
            for i,j,k,g in product(range(ab),range(ac),range(bc),range(abc))]


def explicit_cut_profile(ab, ac, bc, abc):
    """Independent support-based check: disjoint row supports in each cut."""
    entries=explicit_wire_entries(ab,ac,bc,abc)
    ranks=[]
    for cut in range(3):
        supports={}
        for row in entries:
            key=row[cut]
            col=tuple(row[i] for i in range(3) if i!=cut)
            supports.setdefault(key,set()).add(col)
        seen=set()
        for columns in supports.values():
            if seen.intersection(columns):
                raise AssertionError("non-disjoint row supports")
            seen.update(columns)
        ranks.append(len(supports))
    return tuple(ranks)
