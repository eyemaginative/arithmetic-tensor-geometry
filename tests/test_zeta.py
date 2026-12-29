"""Finite identities and high-precision reference samples (no runtime mpmath dependency)."""
import math
import unittest
from fractions import Fraction
from atg.zeta import zeta_sum, primes, prime_product, character, dirichlet_l, complex_zeta, critical_probe

# Generated independently with mpmath 1.3.0 at 60 decimal digits, rounded to double.
ZETA = [1.6449340668482264, 1.2020569031595942, 1.0823232337111381, 1.03692775514337, 1.0173430619844492]
L = {3: [0.6045997880780726, 0.7813024128964863, 0.8840238117500798, 0.9400256808771238, 0.9694405892351532, 0.9845603632536777], 4: [0.7853981633974483, 0.915965594177219, 0.9689461462593694, 0.9889445517411053, 0.9961578280770881, 0.9986852222184381]}
REFS = [(0.1, 0, -0.6030375198562418, 0.0), (0.1, 1, 0.014363306670815052, -0.4713491578768558), (0.1, 5, 0.6477319645868996, 0.27826912615278626), (0.1, 10, 1.7088079585277516, -0.10657889158382054), (0.1, 14.134725, -0.3678634450367148, -0.07215036092324018), (0.1, 21.02204, -0.5685358543514905, 0.1388059612863531), (0.1, 25, -0.6674061440982901, -0.300382391617091), (0.3, 0, -0.904559257253984, 0.0), (0.3, 1, 0.05815105601212926, -0.5915468434401688), (0.3, 5, 0.6756489981160233, 0.2541447865546774), (0.3, 10, 1.6217854123392161, -0.11296184670843107), (0.3, 14.134725, -0.16959763259430974, -0.02999111916273942), (0.3, 21.02204, -0.2504341836668874, 0.05880052165551264), (0.3, 25, -0.28820166958746124, -0.12962518049689428), (0.5, 0, -1.4603545088095868, 0.0), (0.5, 1, 0.14393642707718907, -0.722099743531673), (0.5, 5, 0.7018123711656866, 0.2310380083914199), (0.5, 10, 1.5448952202967527, -0.11533646527127338), (0.5, 14.134725, 1.767429841384904e-08, -1.1102028930923116e-07), (0.5, 21.02204, 8.984836054354572e-08, 4.007090847649033e-07), (0.5, 25, 0.004984593364035676, -0.014012301962583382), (0.7, 0, -2.7783884455536954, 0.0), (0.7, 1, 0.2843053964935852, -0.8413530019555016), (0.7, 5, 0.7263291151577952, 0.20908727604572885), (0.7, 10, 1.4770846832243507, -0.11469565736394513), (0.7, 14.134725, 0.14497668909086087, 0.020746309806978325), (0.7, 21.02204, 0.19762660145240932, -0.04203621009659776), (0.7, 25, 0.2315864077134722, 0.06202269889326253), (0.9, 0, -9.430114019402255, 0.0), (0.9, 1, 0.475713231390908, -0.9159495733024656), (0.9, 5, 0.7492926332399253, 0.18839721995874548), (0.9, 10, 1.417380941157714, -0.11183913223904131), (0.9, 14.134725, 0.26884419231132023, 0.03452862465059539), (0.9, 21.02204, 0.35398042374444694, -0.0709753573114264), (0.9, 25, 0.40667929512879725, 0.10985273171157264)]

class ZetaTests(unittest.TestCase):
    def test_real_sums(self):
        for s in range(2,7):
            for n in (1,2,5,10,20,50,100,200,500,1000):
                r=zeta_sum(s,n)
                self.assertAlmostEqual(r['partial'],float(sum(Fraction(1,k**s) for k in range(1,n+1))),places=14)
                self.assertLessEqual(r['lower'],ZETA[s-2]+3e-15)
                self.assertGreaterEqual(r['upper'],ZETA[s-2]-3e-15)
                self.assertAlmostEqual(r['tail_high'],n**(1-s)/(s-1),places=15)
    def test_prime_sieve(self):
        known=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199]
        for p in range(2,201):
            self.assertEqual(primes(p),tuple(x for x in known if x<=p))
    def test_products(self):
        for s in range(2,7):
            for p in (2,3,5,10,20,50,100,200):
                r=prime_product(s,p)
                exact=math.prod(Fraction(x**s,x**s-1) for x in r['primes'])
                self.assertAlmostEqual(r['product'],float(exact),places=14)
                self.assertLessEqual(r['partial'],r['product']+3e-15)
                self.assertLessEqual(r['product'],ZETA[s-2]+3e-15)
                self.assertGreaterEqual(r['upper'],ZETA[s-2]-3e-15)
    def test_characters(self):
        for q in (3,4):
            self.assertEqual(tuple(character(q,n) for n in range(q)),(0,1,-1) if q==3 else (0,1,0,-1))
            for a in range(-12,13):
                for b in range(-12,13):
                    self.assertEqual(character(q,a*b),character(q,a)*character(q,b))
                    self.assertEqual(character(q,a+q),character(q,a))
    def test_l_series(self):
        for q in (3,4):
            for s in range(1,7):
                for b in (1,2,5,10,20,50,100,200):
                    r=dirichlet_l(q,s,b)
                    direct=sum(Fraction(character(q,n),n**s) for n in range(1,q*b+1))
                    self.assertAlmostEqual(r['partial'],float(direct),places=14)
                    self.assertLessEqual(r['partial'],L[q][s-1]+3e-15)
                    self.assertGreaterEqual(r['upper'],L[q][s-1]-3e-15)
                    if s==1:self.assertAlmostEqual(r['reference'],L[q][0],places=14)
                    else:self.assertIsNone(r['reference'])
    def test_complex_reference(self):
        for sigma,t,re,im in REFS:
            self.assertLess(abs(complex_zeta(sigma,t)-complex(re,im)),1e-9)
    def test_depths_and_plot(self):
        for sigma,t,_,_ in REFS:
            for depth in (24,32,48,64):
                r=critical_probe(sigma,t,depth)
                self.assertTrue(math.isfinite(r['magnitude']))
                self.assertEqual(len(r['samples']),17)
                self.assertEqual(r['samples'][0][0],.1)
                self.assertEqual(r['samples'][-1][0],.9)
                self.assertTrue(all(math.isfinite(y) and y>=0 for _,y in r['samples']))
                self.assertEqual(r['change'] is None, depth==24)
    def test_near_zero_not_exact(self):
        self.assertTrue(1e-8 < abs(complex_zeta(.5,14.134725)) < 2e-7)
        self.assertTrue(3e-7 < abs(complex_zeta(.5,21.02204)) < 5e-7)
        self.assertGreater(abs(complex_zeta(.6,14.134725)),.01)
        self.assertGreater(abs(complex_zeta(.5,14)),.1)
    def test_validation(self):
        for f,args in [(zeta_sum,(1,10)),(zeta_sum,(2,0)),(zeta_sum,(2,1001)),(zeta_sum,(2.5,10)),(primes,(1,)),(primes,(201,)),(prime_product,(0,20)),(character,(5,1)),(character,(3,1.5)),(dirichlet_l,(4,0,1)),(dirichlet_l,(4,1,0)),(complex_zeta,(1,14)),(complex_zeta,(.5,26)),(complex_zeta,(.5,14,40)),(complex_zeta,(float('nan'),1))]:
            with self.assertRaises(ValueError): f(*args)

if __name__ == '__main__': unittest.main()
