import unittest
from itertools import product
from math import inf
from atg.spectrum import (diagonal_operations, cut_profile, wire_bounds, compare_cuts,
    cut_rate_bound, direct_sum_profile, tensor_product_profile, explicit_cut_profile)

class SpectrumTests(unittest.TestCase):
    def test_diagonal(self):
        self.assertEqual(diagonal_operations(2,3,4),(5,6,16))
    def test_independent_labels(self):
        self.assertEqual(cut_profile(1,1,1,8),(8,8,8))
        self.assertEqual(wire_bounds(1,1,1,8),((8,8),(8,8)))
    def test_pair_wire(self):
        self.assertEqual(cut_profile(2,1,1,1),(2,2,1))
        self.assertEqual(cut_profile(1,2,1,1),(2,1,2))
        self.assertEqual(cut_profile(1,1,2,1),(1,2,2))
    def test_triangle_network(self):
        self.assertEqual(cut_profile(2,2,2,1),(4,4,4))
        self.assertEqual(wire_bounds(2,2,2,1),((4,8),(1,4)))
    def test_explicit_rows(self):
        for d in product(range(1,4),repeat=4):
            self.assertEqual(cut_profile(*d),explicit_cut_profile(*d))
    def test_direct_sum(self):
        self.assertEqual(direct_sum_profile((2,1,1,1),(1,2,1,1)),(4,3,3))
    def test_product(self):
        self.assertEqual(tensor_product_profile((2,1,1,1),(1,2,1,1)),(4,2,2))
    def test_obstruction(self):
        self.assertEqual(compare_cuts((2,1,1,1),(1,1,1,2)),((2,2,True),(2,2,True),(1,2,False)))
    def test_multiple(self):
        self.assertEqual(compare_cuts((1,1,1,2),(1,1,1,4),3,2),((8,16,False),)*3)
        self.assertEqual(compare_cuts((1,1,1,2),(1,1,1,4),4,2),((16,16,True),)*3)
    def test_rate(self):
        self.assertEqual(cut_rate_bound((1,1,1,2),(1,1,1,4)),.5)
        self.assertEqual(cut_rate_bound((2,1,1,1),(1,1,1,2)),0.)
        self.assertEqual(cut_rate_bound((2,1,1,1),(1,1,1,1)),inf)
    def test_bounds(self):
        for d in product(range(1,4),repeat=4):
            r,q=wire_bounds(*d);self.assertLessEqual(q[0],q[1]);self.assertLessEqual(q[1],r[0]);self.assertLessEqual(r[0],r[1])
    def test_invalid(self):
        for f,args in [(cut_profile,(0,1,1,1)),(diagonal_operations,(True,2)),(compare_cuts,((1,1,1,1),(1,1,1,1),0,1))]:
            with self.assertRaises(ValueError): f(*args)
