import itertools
import unittest
from fractions import Fraction
from atg.complexity import growth,multiply,recursive_counts,bilinear


class ComplexityTests(unittest.TestCase):
    def test_growth_defaults(self):
        self.assertEqual(growth(8),((8,16,2),(64,256,4),(512,4096,8)))

    def test_growth_cases(self):
        for n in range(1,65):
            observed=(len(range(n)),sum(1 for _ in itertools.product(range(n),repeat=2)),
                      sum(1 for _ in itertools.product(range(n),repeat=3)))
            for i,row in enumerate(growth(n)):
                self.assertEqual(row[0],observed[i])
                self.assertEqual(row[1],row[2]*row[0])

    def test_multiply_defaults(self):
        r=multiply([1,2,3,4],[5,6,7,8])
        self.assertEqual(r['ordinary'],(19,22,43,50))
        self.assertEqual(r['fast'],r['ordinary'])
        self.assertEqual(r['products'],(65,35,-2,8,24,22,-30))

    def test_multiply_exhaustive(self):
        for flat in itertools.product((-1,0,1),repeat=8):
            a,b=flat[:4],flat[4:]
            expected=tuple(sum(a[2*i+k]*b[2*k+j] for k in range(2)) for i in range(2) for j in range(2))
            r=multiply(a,b)
            self.assertEqual(r['ordinary'],expected)
            self.assertEqual(r['fast'],expected)

    def test_recursion_defaults(self):
        r=recursive_counts(3)
        self.assertEqual((r['n'],r['classical_total'],r['strassen_total']),(8,960,2017))
        r=recursive_counts(10)
        self.assertEqual((r['classical_total'],r['strassen_total']),(2146435072,1971035287))

    def test_recursion_recurrences(self):
        sm,sa=1,0
        for k in range(13):
            n=2**k
            r=recursive_counts(k)
            self.assertEqual((r['strassen_muls'],r['strassen_adds']),(sm,sa))
            self.assertEqual(r['classical_muls'],n*n*n)
            self.assertEqual(r['classical_adds'],sum(n-1 for _ in range(n*n)) if n<=128 else n*n*(n-1))
            sm,sa=7*sm,7*sa+18*n*n

    def test_bilinear_examples(self):
        for c,rank,value in (([1]*4,1,45),([1,1,1,2],2,60),([0]*4,0,0),([2,3,4,6],1,184)):
            r=bilinear(c,[2,3],[4,5])
            self.assertEqual((r['rank'],r['value'],r['reconstructed']),(rank,value,value))

    def test_bilinear_exhaustive(self):
        # Independently reconstruct C itself and evaluate the direct bilinear polynomial.
        for c in itertools.product((-2,-1,0,1,2),repeat=4):
            for x,y in (((2,3),(4,5)),((-1,2),(0,3)),((0,0),(2,-3))):
                r=bilinear(c,x,y)
                self.assertEqual(len(r['terms']),r['rank'])
                recovered=tuple(sum(Fraction(u[i])*v[j] for u,v in r['terms']) for i in range(2) for j in range(2))
                self.assertEqual(recovered,c)
                expected=x[0]*(c[0]*y[0]+c[1]*y[1])+x[1]*(c[2]*y[0]+c[3]*y[1])
                self.assertEqual(r['value'],expected)
                self.assertEqual(r['reconstructed'],expected)
                # For nonzero rank-one, both matrix rows must be proportional.
                if r['rank']==1:self.assertEqual(c[0]*c[3],c[1]*c[2])
                if r['rank']==2:self.assertNotEqual(c[0]*c[3],c[1]*c[2])

    def test_validation(self):
        for f,args in ((growth,(0,)),(growth,(1.5,)),(multiply,([1],[2])),(recursive_counts,(-1,)),(bilinear,([1]*4,[1],[1,2]))):
            with self.assertRaises(ValueError):f(*args)
