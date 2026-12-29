"""Cross-check ATG-12 with independent arithmetic and prior modules."""
import math
from fractions import Fraction
from itertools import combinations
import unittest

from atg import capstone as C, networks as N, stability as S, zeta as Z
from atg.foundations import outer


class Capstone(unittest.TestCase):
    def test_iterator_outer(self):
        self.assertEqual(outer(iter([2, 3]), iter([4, 5])), [[8, 10], [12, 15]])

    def test_projections(self):
        i = [[1,0],[0,1]]
        for a, expected in ((0,(1,1,1)),(1,(1,2,2))):
            t = N.local_transform(N.diagonal2(), [[1,a],[0,0]], i, i)
            self.assertEqual(N.flatten_ranks(t), expected)

    def test_norm_sources(self):
        for d in (2,3,5,7):
            for a in range(-10,11):
                for b in range(-10,11):
                    self.assertEqual(C.norm_seed(a,b,d), a*a-d*b*b)

    def test_family(self):
        i = [[1,0],[0,1]]
        for m in range(-30,31):
            t = N.local_transform(N.diagonal2(), [[1,1],[0,m]], i, i)
            rows = N.flatten(t,0)
            minors = [rows[0][u]*rows[1][v]-rows[1][u]*rows[0][v]
                      for u,v in combinations(range(4),2)]
            for p in C.PRIMES:
                r = C.family(m,p)
                self.assertEqual(r["entries"],tuple(t.values()))
                self.assertEqual(r["minor_gcd"], math.gcd(*minors))
                self.assertEqual(r["ranks"], N.flatten_ranks(t))
                self.assertEqual(r["height"],max(1,abs(m)))
                self.assertEqual(r["local_ranks"],(1 if m%p==0 else 2,2,2))
                self.assertEqual(r["reduced"],tuple(x%p for x in t.values()))

    def test_all_shifts(self):
        for p in C.PRIMES:
            for m in (-999,-6,0,1,6,8,18,49,999):
                for h in (-99,-3,0,1,99):
                    for k in range(1,7):
                        result=C.perturb(m,p,k,h)
                        other=S.determinant_stability([1,1,0,m],[0,0,0,h],p,k)
                        self.assertEqual(result['new'],other['det_b'])
                        self.assertEqual(result['new']%p, result['residue'])
                        self.assertEqual(result['guaranteed'],other['certificate'])
                        self.assertEqual(result['stable'],other['stable'])
                        self.assertEqual(result['after'],other['valuation_b'])
                        if result['guaranteed']:
                            self.assertTrue(result['stable'])

    def test_zero_case(self):
        self.assertEqual(C.family(0,2)['ranks'],(1,2,2))
        self.assertEqual(C.family(0,2)['local_ranks'],(1,2,2))
        self.assertIsNone(C.perturb(6,2,1,-3)['after'])
        self.assertTrue(C.perturb(0,2,6,0)['stable'])
        self.assertFalse(C.perturb(0,2,6,0)['guaranteed'])

    def test_witness_count(self):
        for p in C.PRIMES:
            for b in (1,p-1,p,p+1,12,30,120):
                res=C.search(b,p)
                witnesses=[(x,y) for x,y in combinations(range(1,b+1),2)
                           if (x%p==0) != (y%p==0)]
                self.assertEqual(res['pairs'],len(witnesses))
                self.assertEqual(res['witness'],witnesses[0] if witnesses else None)
                self.assertEqual(res['drops'],tuple(range(p,b+1,p)))

    def test_all_windows(self):
        # Grow the square one border at a time. This uses gcd, independent of the subset sum.
        for p in C.PRIMES:
            w=math.prod(Z.primes(p))
            count=0
            for n in range(1,121):
                count += 2*sum(math.gcd(n,j,w)==1 for j in range(1,n))
                count += int(math.gcd(n,w)==1)
                r=C.pair_survey(n,p)
                self.assertEqual(r['count'],count)
                self.assertEqual(r['observed'],Fraction(count,n*n))
                self.assertEqual(r['period'],w)
                self.assertEqual(r['complete'],n%w==0)
                self.assertAlmostEqual(float(r['density']),1/Z.prime_product(2,p)['product'],14)
                if r['complete']:
                    self.assertEqual(r['gap'],0)

    def test_export(self):
        from collections import Counter
        rows=list(C.pair_rows(30,5))
        self.assertEqual(Counter(x[2] for x in rows),{0:576,2:225,3:75,5:24})
        self.assertEqual([x[:2] for x in rows],[(m,r) for m in range(1,31) for r in range(1,31)])
        self.assertEqual(C.pair_survey(30,7)['gap'],Fraction(37,44100))
        self.assertEqual(C.pair_survey(5,5)['gap'],Fraction(3,25))
        self.assertIn((7,7,0),rows)

    def test_instrument_recovery(self):
        for p in (2,3,5,7):
            for m in range(p):
                for r in range(p):
                    seen={((x+y)%p,m*y%p,r*y%p) for x in range(p) for y in range(p)}
                    self.assertEqual(len(seen),p**2 if m or r else p)

    def test_redesign(self):
        for p in (2,3,5,7):
            for m in range(1,p+1):
                for r in range(1,p+1):
                    for sign in (-1,1):
                        rank=C.stacked_rank(m,r,p,sign)
                        seen={((x+y)%p,m*y%p,(x+sign*y)%p,r*y%p)
                              for x in range(p) for y in range(p)}
                        self.assertEqual(len(seen),p**rank)
        for p in C.PRIMES:
            count=0
            for n in range(1,121):
                # Reflection across the diagonal preserves joint rank.
                for r in range(1,n+1):
                    if all(C.stacked_rank(n,r,q,-1)==2 for q in C.PRIMES if q<=p):
                        count+=1 if n==r else 2
                s=C.pair_survey(n,p)
                self.assertEqual(s['redesign'],count)
                self.assertGreaterEqual(s['rescued'],0)
        self.assertEqual(C.pair_survey(30,5)['rescued'],99)
        with self.assertRaises(ValueError):
            C.stacked_rank(3,3,3,0)

    def test_invalid(self):
        for fn,args in ((C.norm_seed,(1,1,4)),(C.norm_seed,(11,1,2)),(C.family,(1000,2)),
                        (C.family,(1,9)),(C.family,(True,2)),(C.perturb,(2,7,0,1)),
                        (C.perturb,(4,2,7,1)),(C.perturb,(4,2,1,100)),(C.search,(121,3)),
                        (C.pair_survey,(0,5)),(C.pair_survey,(20,4)),(C.pair_survey,(2.0,2))):
            with self.assertRaises(ValueError):
                fn(*args)
