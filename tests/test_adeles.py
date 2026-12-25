from fractions import Fraction as F
import unittest
from atg.adeles import factors,profile,pnorm,product_formula,tuple_profile,crt,approximation

class AdelesTests(unittest.TestCase):
    def test_factor(self):
        self.assertEqual(factors(1),{})
        self.assertEqual(factors(2**4*3**2*101),{2:4,3:2,101:1})
    def test_profile(self):
        self.assertEqual(profile(F(-12,35)),((2,2,F(1,4)),(3,1,F(1,3)),(5,-1,F(5)),(7,-1,F(7))))
        self.assertEqual(profile(F(2,2)),())
    def test_all_rational_products(self):
        for n in range(-50,51):
            if n:
                for d in range(1,31):
                    self.assertEqual(product_formula(F(n,d)),1)
    def test_zero(self):
        with self.assertRaises(ValueError):product_formula(0)
        self.assertEqual(pnorm(0,3),0)
    def test_primes_beyond_presets(self):
        self.assertEqual(pnorm(F(101,997),101),F(1,101))
        self.assertEqual(pnorm(F(101,997),997),997)
        with self.assertRaises(ValueError):pnorm(1,9)
    def test_tuple(self):
        t=tuple_profile(2,F(1,4),F(1,3),1)
        self.assertEqual(t,dict(nonintegral=(2,3),idele=True,diagonal=False,norm_product=24))
        self.assertIsNone(tuple_profile(2,F(1,4),F(1,3),0)['norm_product'])
    def test_tuple_diagonal(self):
        self.assertTrue(tuple_profile(1,1,1,1)['diagonal'])
        self.assertTrue(tuple_profile(0,0,0,0)['diagonal'])
        self.assertFalse(tuple_profile(1,1,1,0)['diagonal'])
        self.assertFalse(tuple_profile(1,0,1,1)['idele'])
    def test_tuple_nonprincipal_norm_one(self):
        self.assertEqual(tuple_profile(12,12,12,1)['norm_product'],1)
        self.assertFalse(tuple_profile(12,12,12,1)['diagonal'])
    def test_crt(self):
        self.assertEqual(crt(5,8,4,9),(13,72))
        self.assertEqual(crt(-3,8,-5,9),(13,72))
    def test_crt_exhaustive(self):
        for m,n in [(2,3),(4,9),(8,9),(5,7),(25,8)]:
            for a in range(m):
                for b in range(n):
                    x,M=crt(a,m,b,n)
                    self.assertEqual(M,m*n)
                    self.assertEqual((x%m,x%n),(a,b))
                    self.assertTrue(0<=x<M)
    def test_crt_invalid(self):
        for args in [(1,4,2,8),(1,1,2,3),(1,2,2,2)]:
            with self.assertRaises(ValueError):crt(*args)
    def test_approx_default(self):
        t=approximation(F(1,2),10)
        self.assertEqual(t['value'],F(373,721))
        self.assertEqual(t['error'],F(25,1442))
        self.assertEqual(t['bound'],F(36,721))
    def test_approx_sweep(self):
        for n in range(-7,8):
            for d in range(1,8):
                for k in (0,1,10,100,1000):
                    for a,b in ((5,4),(0,0),(-1,-1)):
                        t=approximation(F(n,d),k,a,b)
                        self.assertLessEqual(t['error'],t['bound'])
                        self.assertEqual((t['residue8'],t['residue9']),(a%8,b%9))
                        self.assertEqual(t['denominator'],1+72*k)
    def test_validation(self):
        with self.assertRaises(TypeError):profile(0.5)
        with self.assertRaises(ValueError):factors(0)
        with self.assertRaises(ValueError):approximation(1,-1)
        with self.assertRaises(ValueError):tuple_profile(1,1,1,2)
