import unittest
from math import sqrt, isclose
from atg import outer, diagonal_coefficients, contract_shared, geometric_price

class TestFoundations(unittest.TestCase):
    def test_outer(self):
        self.assertEqual(outer([2,3],[4,5]), [[8,10],[12,15]])
    def test_rank_invariant(self):
        for a in range(-2,3):
            for b in range(-2,3):
                m=outer([a,b],[b,a])
                self.assertEqual(m[0][0]*m[1][1]-m[0][1]*m[1][0],0)
    def test_diagonal(self):
        for d in range(1,5):
            D=diagonal_coefficients(d)
            self.assertEqual(len(D), d**3)
            self.assertEqual(sum(D.values()), d)
            self.assertTrue(all(v == int(len(set(k))==1) for k,v in D.items()))
    def test_contraction(self):
        self.assertEqual(contract_shared([1,2],[3,4],[5,6]),63)
        self.assertEqual(contract_shared([1,-2],[3,4],[5,6]),-33)
    def test_equilateral(self):
        self.assertTrue(isclose(geometric_price(.5,sqrt(3)/2,8,2)[1],9))
    def test_degenerate(self):
        self.assertEqual(geometric_price(.5,0,2),(1,1))
        self.assertEqual(geometric_price(2,0,2),(2,2))
    def test_copies(self):
        self.assertTrue(isclose(geometric_price(.3,.7,4,3)[1],3*geometric_price(.3,.7,4)[1]))
    def test_dimension_one(self):
        self.assertEqual(geometric_price(.5,1,1)[1],0)
    def test_validation(self):
        for args in [(0,0,0),(0,0,2,0),(float('nan'),0,2)]:
            with self.assertRaises(ValueError): geometric_price(*args)
        with self.assertRaises(ValueError): contract_shared([1],[1,2])
        with self.assertRaises(ValueError): diagonal_coefficients(0)
