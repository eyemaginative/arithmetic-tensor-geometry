import unittest
from fractions import Fraction
from itertools import product
from atg.networks import matmul, rank_q, diagonal2, local_transform, flatten, flatten_ranks
I=[[1,0],[0,1]]; P=[[1,0],[0,0]]; Z=[[0,0],[0,0]]; S=[[0,1],[1,0]]
class TestNetworks(unittest.TestCase):
    def test_matrix(self):
        self.assertEqual(matmul([[1,2],[3,4]],[[2,0],[1,3]]),[[4,6],[10,12]])
    def test_rectangular(self):
        self.assertEqual(matmul([[1,2,3]],[[1],[2],[3]]),[[14]])
    def test_dimension(self):
        for a,b in [([[1,2]],[[1]]),([[1],[1,2]],[[1]]),([],[[1]])]:
            with self.assertRaises(ValueError): matmul(a,b)
    def test_rank(self):
        self.assertEqual([rank_q(m) for m in (I,P,Z,[[1,2,3],[2,4,6]],[[Fraction(1,3),1],[1,3]])],[2,1,0,1,1])
    def test_gauge(self):
        a=[[1,2],[3,4]];b=[[2,0],[1,3]]
        for s in range(-5,6):
            self.assertEqual(matmul(matmul(a,[[1,s],[0,1]]),matmul([[1,-s],[0,1]],b)),matmul(a,b))
    def test_diagonal(self):
        self.assertEqual(flatten_ranks(diagonal2()),(2,2,2))
        self.assertEqual(flatten(diagonal2(),0),[[1,0,0,0],[0,0,0,1]])
    def test_identity(self):
        self.assertEqual(local_transform(diagonal2(),I,I,I),diagonal2())
    def test_projection(self):
        t=local_transform(diagonal2(),P,I,I)
        self.assertEqual(flatten_ranks(t),(1,1,1));self.assertEqual(sum(t.values()),1)
    def test_zero(self):
        self.assertEqual(flatten_ranks(local_transform(diagonal2(),Z,I,I)),(0,0,0))
    def test_invertible(self):
        for a,b,c in product([I,S,[[1,2],[0,1]]],repeat=3):
            self.assertEqual(flatten_ranks(local_transform(diagonal2(),a,b,c)),(2,2,2))
    def test_monotonicity(self):
        t={(i,j,k):i+2*j-3*k for i,j,k in product(range(2),repeat=3)}
        for a,b,c in product([I,P,Z,S,[[1,1],[0,1]]],repeat=3):
            self.assertTrue(all(x<=y for x,y in zip(flatten_ranks(local_transform(t,a,b,c)),flatten_ranks(t))))
    def test_validation(self):
        with self.assertRaises(ValueError): flatten(diagonal2(),3)
        with self.assertRaises(ValueError): local_transform({},I,I,I)
        with self.assertRaises(ValueError): local_transform(diagonal2(),[[1]],I,I)
