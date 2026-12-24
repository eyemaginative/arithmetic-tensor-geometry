from fractions import Fraction as F
import unittest
from atg.padics import (valuation, rational_valuation, absolute_value,
                        distance, digit_rows, residue_groups, lift_rows, PRIMES, RADICANDS)


class PadicTests(unittest.TestCase):
    def test_valuation(self):
        self.assertEqual(valuation(1000,2),3)
        self.assertEqual(valuation(-1000,2),3)
        self.assertEqual(valuation(1000,5),3)
        self.assertIsNone(valuation(0,2))

    def test_rational_valuation(self):
        self.assertEqual(rational_valuation(F(3,8),2),-3)
        self.assertEqual(absolute_value(F(3,8),2),8)
        self.assertEqual(absolute_value(F(2,2),2),1)
        self.assertEqual(absolute_value(0,2),0)

    def test_distance(self):
        self.assertEqual(distance(1,1001,2),F(1,8))
        self.assertEqual(distance(9,9,7),0)
        self.assertEqual(distance(F(1,2),0,2),2)

    def test_multiplicativity(self):
        for p in PRIMES:
            for a in range(-10,11):
                for b in range(-10,11):
                    self.assertEqual(absolute_value(a*b,p),absolute_value(a,p)*absolute_value(b,p))

    def test_ultrametric(self):
        for p in PRIMES:
            for x in range(-4,5):
                for y in range(-4,5):
                    for z in range(-4,5):
                        self.assertLessEqual(distance(x,z,p), max(distance(x,y,p),distance(y,z,p)))

    def test_negative_digits(self):
        self.assertEqual(digit_rows(-1,2,5)[-1],(5,32,31,1))
        self.assertEqual(digit_rows(-1,7,4)[-1],(4,2401,2400,6))

    def test_rational_digits(self):
        self.assertEqual(digit_rows(F(1,3),2,5)[-1],(5,32,11,0))
        self.assertEqual(digit_rows(F(2,2),2,3)[-1],(3,8,1,0))
        with self.assertRaises(ValueError): digit_rows(F(1,2),2,5)

    def test_digit_sweep(self):
        for p in PRIMES:
            for n in range(-10,11):
                for d in range(1,10):
                    q=F(n,d)
                    if q.denominator%p==0:
                        with self.assertRaises(ValueError): digit_rows(q,p,5)
                        continue
                    previous=0
                    for level,m,r,j in digit_rows(q,p,5):
                        self.assertEqual(m,p**level)
                        self.assertEqual(r,previous+j*(m//p))
                        self.assertTrue(0<=r<m and 0<=j<p)
                        self.assertEqual((r*q.denominator-q.numerator)%m,0)
                        previous=r

    def test_groups(self):
        g=residue_groups(0,8,12,2,4)
        self.assertEqual(g[2],((0,('X','Y','Z')),))
        self.assertEqual(g[3],((0,('X','Y')),(4,('Z',))))
        self.assertEqual(g[4],((0,('X',)),(8,('Y',)),(12,('Z',))))

    def test_group_compatibility(self):
        for p in PRIMES:
            for x,y,z in [(0,8,12),(-1,7,15),(1,1,1),(-10,-11,-12)]:
                rows=residue_groups(x,y,z,p,6)
                for level in range(1,7):
                    parent=dict(rows[level-1])
                    for r,names in rows[level]:
                        self.assertTrue(set(names)<=set(parent[r%p**(level-1)]))

    def test_lift_examples(self):
        self.assertEqual(lift_rows(2,7,3),((1,7,(3,4)),(2,49,(10,39)),(3,343,(108,235))))
        self.assertEqual(lift_rows(5,5,3),((1,5,(0,)),(2,25,()),(3,125,())))
        self.assertEqual(lift_rows(1,2,3)[-1][2],(1,3,5,7))

    def test_lifts_exhaustive(self):
        for d in RADICANDS:
            for p in PRIMES:
                for level,m,roots in lift_rows(d,p,6):
                    self.assertEqual(roots,tuple(r for r in range(m) if (r*r-d)%m==0))

    def test_validation(self):
        with self.assertRaises(ValueError): valuation(5,4)
        with self.assertRaises(TypeError): valuation(1.2,2)
        with self.assertRaises(TypeError): distance(1.0,2,3)
        with self.assertRaises(ValueError): digit_rows(1,2,7)
        with self.assertRaises(ValueError): lift_rows(4,2,3)
