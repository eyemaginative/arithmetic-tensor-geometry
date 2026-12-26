import unittest
from fractions import Fraction as F
from itertools import product
from math import gcd
from functools import reduce
from atg.arithmetic_tensors import matrix_profile, cut_profile, flattenings, height_profile, error_profile, residue


def rank(rows, p=None):
    if p:
        a,b=rows
        span={tuple((i*x+j*y)%p for x,y in zip(a,b)) for i in range(p) for j in range(p)}
        return {1:0,p:1,p*p:2}[len(span)]
    r=[list(map(F,row)) for row in rows]
    pivot=0
    for col in range(len(r[0])):
        k=next((k for k in range(pivot,2) if r[k][col]),None)
        if k is None: continue
        r[k],r[pivot]=r[pivot],r[k]
        s=r[pivot][col]
        r[pivot]=[x/s for x in r[pivot]]
        for k in range(pivot+1,2):
            s=r[k][col]
            r[k]=[x-s*y for x,y in zip(r[k],r[pivot])]
        pivot+=1
        if pivot==2:break
    return pivot


class ArithmeticTensorTests(unittest.TestCase):
    def test_matrix_default(self):
        r=matrix_profile([1,0,0,2],2)
        self.assertEqual((r['det'],r['rank'],r['local_rank'],r['det_norm']),(2,2,1,F(1,2)))
    def test_rational_reduction(self):
        self.assertEqual(residue(F(1,3),2),1)
        self.assertEqual(residue(F(2,2),2),1)
        self.assertIsNone(matrix_profile([F(1,2),0,0,1],2)['reduced'])
        self.assertEqual(matrix_profile([F(2,2),0,0,F(2,2)],2)['local_rank'],2)
        with self.assertRaises(ValueError):residue(F(1,2),2)
    def test_matrix_grid(self):
        for x in product(range(-2,3), repeat=4):
            for d in (1,2,3):
                t=tuple(F(n,d) for n in x)
                for p in (2,3,5,7):
                    r=matrix_profile(t,p)
                    self.assertEqual(r['rank'],rank([t[:2],t[2:]]))
                    self.assertEqual(r['det'],t[0]*t[3]-t[1]*t[2])
                    residues=[next((i for i in range(p) if (i*q.denominator-q.numerator)%p==0),None) for q in t]
                    self.assertEqual(r['integral'],None not in residues)
                    if r['integral']:
                        self.assertEqual(r['local_rank'],rank([residues[:2],residues[2:]],p))
                        self.assertLessEqual(r['local_rank'],r['rank'])
    def test_flatten_order(self):
        self.assertEqual(flattenings(range(8)),(((0,1,2,3),(4,5,6,7)),((0,1,4,5),(2,3,6,7)),((0,2,4,6),(1,3,5,7))))
    def test_cut_default(self):
        self.assertEqual(cut_profile([1,0,0,0,0,0,0,2],2)['local_ranks'],(1,1,1))
        self.assertEqual(cut_profile([1]*8,2)['ranks'],(1,1,1))
    def test_cut_grid(self):
        for x in product(range(2),repeat=8):
            rows=flattenings(x)
            target=tuple(rank(f) for f in rows)
            for p in (2,3,5,7):
                r=cut_profile(x,p)
                self.assertEqual(r['ranks'],target)
                self.assertEqual(r['local_ranks'],tuple(rank(f,p) for f in rows))
                self.assertTrue(all(a<=b for a,b in zip(r['local_ranks'],target)))
    def test_height_default(self):
        r=height_profile([2,4,6,0],F(3,5))
        self.assertEqual((r['real'],r['finite'],r['height'],r['primitive']),(F(18,5),F(5,6),3,(1,2,3,0)))
    def test_height_zero(self):
        self.assertIsNone(height_profile([0,0,0,0]))
        self.assertIsNone(height_profile([1,1,1,1],0))
    def test_height_scale(self):
        for x in product((-2,0,3),repeat=4):
            if not any(x):continue
            for s in (F(1),F(-3,5),F(2,3),F(7),F(1,11)):
                r=height_profile(x,s)
                expected=max(map(abs,x))//reduce(gcd,x,0)
                self.assertEqual(r['height'],expected)
                t=[s*a for a in x]
                def norm(q,p):
                    if not q:return F(0)
                    n,d=abs(q.numerator),q.denominator
                    v=0
                    while n%p==0:n//=p;v+=1
                    while d%p==0:d//=p;v-=1
                    return F(p)**(-v)
                local=F(1)
                for p in (2,3,5,7,11):local*=max(norm(q,p) for q in t)
                self.assertEqual(r['finite'],local)
                self.assertEqual(r['real']*local,expected)
    def test_dual_error_default(self):
        r=error_profile(64,4,2,2)
        self.assertEqual((r['relative_squared'],r['local_norm'],r['modulus'],r['both']),(F(1,512),F(1,4),4,True))
        self.assertFalse(error_profile(64,4,2,3)['local_ok'])
        self.assertFalse(error_profile(8,4,2,2)['real_ok'])
    def test_dual_error_grid(self):
        for m,e,p,k,d in product((1,8,64,100),range(-4,5),(2,3,5,7),(1,2,3),(2,10,100)):
            r=error_profile(m,e,p,k,F(1,d))
            self.assertEqual(r['relative_squared'],F(e*e,2*m*m))
            self.assertEqual(r['real_ok'],e*e*d*d<=2*m*m)
            self.assertEqual(r['local_ok'],e%(p**k)==0)
            self.assertEqual(r['local_ok'],r['local_norm']<=F(1,p**k))
            self.assertEqual(r['both'],r['real_ok'] and r['local_ok'])
    def test_validation(self):
        with self.assertRaises(ValueError):matrix_profile([1,2,3],2)
        with self.assertRaises(ValueError):matrix_profile([1,2,3,4],4)
        with self.assertRaises(ValueError):cut_profile([F(1,2)]*8,2)
        with self.assertRaises(ValueError):height_profile([])
        with self.assertRaises(ValueError):error_profile(0,1,2,1)
        with self.assertRaises(ValueError):error_profile(1,1,2,0)
