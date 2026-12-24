from fractions import Fraction as F
import unittest
from atg.numberfields import Quadratic as Q, norm_one_point, residue_experiment, RADICANDS, PRIMES


class NumberFieldTests(unittest.TestCase):
    def test_irrational_square(self):
        self.assertEqual(Q(2,0,1)*Q(2,0,1), Q(2,2,0))

    def test_default(self):
        a,b=Q(2,1,1),Q(2,1,-1)
        self.assertEqual(a+b,Q(2,2,0))
        self.assertEqual(a-b,Q(2,0,2))
        self.assertEqual(a*b,Q(2,-1,0))
        self.assertEqual(a/b,Q(2,-3,-2))

    def test_rational_coefficients(self):
        a=Q(5,F(1,2),F(1,2))
        self.assertEqual(a*a,a+Q(5,1,0))
        self.assertEqual(a.norm(),-1)

    def test_inverse(self):
        a=Q(2,1,1)
        self.assertEqual(a.inverse(),Q(2,-1,1))
        self.assertEqual(a*a.inverse(),Q(2,1,0))

    def test_zero(self):
        with self.assertRaises(ZeroDivisionError):
            Q(2,0,0).inverse()

    def test_polynomial(self):
        self.assertEqual(Q(2,1,1).minimal_polynomial(),(1,-2,-1))
        self.assertEqual(Q(5,F(1,2),F(1,2)).minimal_polynomial(),(1,-1,-1))
        self.assertEqual(Q(2,F(1,3),0).minimal_polynomial(),(1,F(-1,3)))

    def test_norm_properties(self):
        for d in RADICANDS:
            vals=[Q(d,F(a,2),F(b,3)) for a in range(-2,3) for b in range(-2,3)]
            one=Q(d,1,0)
            for a in vals:
                self.assertEqual(a+a.conjugate(),Q(d,a.trace(),0))
                self.assertEqual(a*a.conjugate(),Q(d,a.norm(),0))
                if a!=Q(d,0,0):
                    self.assertEqual(a*a.inverse(),one)
                for b in vals:
                    self.assertEqual((a*b).norm(),a.norm()*b.norm())
                    self.assertEqual((a*b).conjugate(),a.conjugate()*b.conjugate())

    def test_conic_examples(self):
        self.assertEqual(norm_one_point(2,F(1,2)),Q(2,3,2))
        self.assertEqual(norm_one_point(2,F(1,3)),Q(2,F(11,7),F(6,7)))

    def test_conic_sweep(self):
        for d in RADICANDS:
            for n in range(-8,9):
                for m in range(1,9):
                    t=F(n,m)
                    point=norm_one_point(d,t)
                    self.assertEqual(point.norm(),1)
                    self.assertEqual(point.b,t*(point.a+1))

    def test_residue_examples(self):
        self.assertEqual(residue_experiment(2,7)[0],(3,4))
        self.assertEqual(len(residue_experiment(2,7)[1]),6)
        self.assertEqual(residue_experiment(2,3)[0],())
        self.assertEqual(len(residue_experiment(2,3)[1]),4)

    def test_residue_counts(self):
        for d in RADICANDS:
            for p in PRIMES:
                roots,points=residue_experiment(d,p)
                self.assertEqual(len(set(points)),len(points))
                if p!=2 and d%p!=0:
                    self.assertEqual(len(points),p-1 if roots else p+1)
                for x,y in points:
                    self.assertEqual((x*x-d*y*y)%p,1)

    def test_validation(self):
        for d in (1,4,6,-2,2.0):
            with self.assertRaises(ValueError): Q(d,1,1)
        with self.assertRaises(TypeError): Q(2,0.5,1)
        with self.assertRaises(ValueError): Q(2,1,1)+Q(3,1,1)
        with self.assertRaises(ValueError): residue_experiment(2,9)
        with self.assertRaises(TypeError): norm_one_point(2,0.5)
