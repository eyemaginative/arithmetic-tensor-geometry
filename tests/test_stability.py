import itertools
import unittest
from fractions import Fraction
from atg.stability import nearest_congruent, determinant_stability, inverse_sensitivity, repeated_error


def independent_norm(x,p):
    x=Fraction(x)
    if not x: return Fraction(0)
    n,d=abs(x.numerator),x.denominator
    result=Fraction(1)
    while n%p==0: n//=p; result/=p
    while d%p==0: d//=p; result*=p
    return result


class StabilityTests(unittest.TestCase):
    def test_nearest_examples(self):
        self.assertEqual(nearest_congruent(38,1,2,3)['nearest'],41)
        self.assertEqual(nearest_congruent(38,1,2,4)['error'],5)
        self.assertEqual(nearest_congruent(37,1,2,3)['nearest'],33)
        self.assertTrue(nearest_congruent(37,1,2,3)['tie'])

    def test_nearest_exhaustive(self):
        for t,r,p,k in itertools.product(range(-15,16),range(-2,3),(2,3,5,7),range(1,4)):
            m=p**k
            candidates=[x for x in range(t-m,t+m+1) if (x-r)%m==0]
            expected=min(candidates,key=lambda x:(abs(x-t),x))
            a=nearest_congruent(t,r,p,k)
            self.assertEqual(a['nearest'],expected)
            self.assertEqual(a['error'],abs(expected-t))
            self.assertEqual(a['tie'],sum(abs(x-t)==abs(expected-t) for x in candidates)==2)
            self.assertLessEqual(2*a['error'],m)

    def test_determinant_examples(self):
        a,e=[1,0,0,4],[0,0,0,1]
        r=determinant_stability(a,e,2,3)
        self.assertEqual((r['det_a'],r['det_b'],r['valuation_b'],r['certificate']),(4,12,2,True))
        r=determinant_stability(a,e,2,2)
        self.assertEqual((r['det_b'],r['valuation_b'],r['certificate']),(8,3,False))

    def test_singular_and_stable_without_certificate(self):
        a=[1,0,0,4]
        r=determinant_stability(a,[0,0,0,-1],2,2)
        self.assertIsNone(r['valuation_b'])
        self.assertEqual(r['det_b'],0)
        self.assertFalse(r['stable'])
        r=determinant_stability(a,[0,0,0,2],2,2)
        self.assertFalse(r['certificate'])
        self.assertTrue(r['stable'])

    def test_determinant_exhaustive(self):
        patterns=[(0,0,0,0),(1,0,0,-1),(0,1,-1,0),(1,1,1,1),(-1,0,1,1)]
        for a,e,p,k in itertools.product(itertools.product((-1,0,1),repeat=4),patterns,(2,3,5,7),range(1,4)):
            r=determinant_stability(a,e,p,k); b=r['matrix']
            self.assertEqual(r['delta']%p**k,0)
            # Independent determinant by permutation expansion.
            self.assertEqual(r['det_b'],sum(sign*b[i]*b[2+j] for i,j,sign in ((0,1,1),(1,0,-1))))
            va=independent_norm(r['det_a'],p); vb=independent_norm(r['det_b'],p)
            self.assertEqual(r['stable'],va==vb)
            self.assertEqual(r['certificate'],va>Fraction(1,p**k))
            if r['certificate']: self.assertTrue(r['stable'])

    def test_inverse_examples(self):
        r=inverse_sensitivity(4,8,32,2)
        self.assertEqual((r['x'],r['y'],r['real_input'],r['local_relative'],r['real_inverse'],r['local_inverse']),
                         (Fraction(1,8),Fraction(3,8),Fraction(1,4),Fraction(1,2),Fraction(16,3),Fraction(1,16)))
        self.assertTrue(r['certificate'])
        self.assertIsNone(inverse_sensitivity(4,-4,32,2)['real_inverse'])

    def test_inverse_exhaustive(self):
        for a,h,d,p in itertools.product(range(-5,6),range(-5,6),(1,2,8,32),(2,3,5,7)):
            r=inverse_sensitivity(a,h,d,p)
            self.assertEqual(r['real_input'],Fraction(abs(h),d))
            if a and a+h:
                expected=Fraction(-h*d,a*(a+h))
                self.assertEqual(r['real_inverse'],abs(expected))
                self.assertEqual(r['local_inverse'],independent_norm(expected,p))
            else: self.assertIsNone(r['real_inverse'])
            if r['certificate']: self.assertEqual(r['norm_x'],r['norm_y'])

    def test_recurrence_examples(self):
        self.assertEqual(repeated_error(2,0,4,2,5)[-1],(5,124,124,124,Fraction(1,4),Fraction(1,4)))
        self.assertEqual(repeated_error(-1,0,4,2,5)[-1],(5,4,4,20,Fraction(1,4),Fraction(1,4)))

    def test_recurrence_exhaustive(self):
        for c,e0,delta,p in itertools.product(range(-3,4),(-4,0,5),(-4,0,4),(2,3,5,7)):
            for j,e,real,rb,local,lb in repeated_error(c,e0,delta,p,8):
                expected=c**j*e0+delta*sum(c**i for i in range(j))
                self.assertEqual(e,expected)
                self.assertEqual(rb,abs(c)**j*abs(e0)+abs(delta)*sum(abs(c)**i for i in range(j)))
                self.assertEqual(local,independent_norm(e,p))
                self.assertLessEqual(real,rb)
                self.assertLessEqual(local,lb)
                self.assertLessEqual(lb,max(independent_norm(e0,p),independent_norm(delta,p)))

    def test_validation(self):
        for f,args in ((nearest_congruent,(1,1,4,2)),(nearest_congruent,(0,0,2,0)),
                       (determinant_stability,([1],[1],2,1)),(inverse_sensitivity,(1,1,0,2)),
                       (repeated_error,(1,0,1,2,-1)),(nearest_congruent,(1.2,1,2,3))):
            with self.assertRaises(ValueError): f(*args)
