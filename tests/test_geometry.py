import math
import unittest
from atg.geometry import (support, directional_width, convex_hull, perimeter,
                          mean_width, normalized_width, sampled_mean_width,
                          transform, shared_index_price)
from atg.foundations import geometric_price

class GeometryTests(unittest.TestCase):
    triangle = [(0,0),(1,0),(.5,math.sqrt(3)/2)]
    square = [(0,0),(1,0),(1,1),(0,1)]
    segment = [(0,0),(2,0)]

    def test_support_and_width(self):
        self.assertAlmostEqual(support(self.square,0),1)
        self.assertAlmostEqual(support(self.square,math.pi),0)
        self.assertAlmostEqual(directional_width(self.square,math.pi/4),math.sqrt(2))

    def test_support_identity(self):
        for theta in [k*math.pi/24 for k in range(48)]:
            self.assertAlmostEqual(directional_width(self.triangle,theta),
                support(self.triangle,theta)+support(self.triangle,theta+math.pi))
    
    def test_triangle(self):
        self.assertAlmostEqual(perimeter(self.triangle),3)
        self.assertAlmostEqual(normalized_width(self.triangle),1.5)
        self.assertAlmostEqual(mean_width(self.triangle),3/math.pi)

    def test_square(self):
        self.assertAlmostEqual(perimeter(self.square),4)
        self.assertAlmostEqual(normalized_width(self.square),2)

    def test_interior_duplicates(self):
        p=self.square+[(.5,.5),(0,0),(.5,0)]
        self.assertEqual(convex_hull(p),convex_hull(self.square))
        self.assertEqual(perimeter(p),4)

    def test_degenerate(self):
        for p,expected in [([(4,8),(4,8)],0), (self.segment+[(1,0)],2)]:
            self.assertAlmostEqual(normalized_width(p),expected)
        self.assertEqual(len(convex_hull(self.segment)),2)
        self.assertAlmostEqual(mean_width(self.segment),4/math.pi)

    def test_samples(self):
        for p in [self.triangle,self.square,self.segment,[(5,1)]]:
            self.assertLess(abs(sampled_mean_width(p,512)-mean_width(p)), 3e-5)

    def test_translation(self):
        for theta in (0,.3,1.5,math.pi):
            self.assertAlmostEqual(directional_width(transform(self.square,translation=(4,-8)),theta),
                                   directional_width(self.square,theta))

    def test_rotation(self):
        a=.43
        self.assertAlmostEqual(normalized_width(transform(self.triangle,theta=a)),1.5)
        self.assertAlmostEqual(directional_width(transform(self.triangle,theta=a),.9),
                               directional_width(self.triangle,.9-a))

    def test_scaling(self):
        for scale in [0,.25,1,3]:
            p=transform(self.square,scale,theta=.4,translation=(2,1))
            self.assertAlmostEqual(normalized_width(p),scale*2)
            self.assertAlmostEqual(shared_index_price(p,8,2),scale*12)

    def test_atg01_agreement(self):
        for x,y in [(.5,math.sqrt(3)/2),(0,0),(2,0),(-1,0),(.3,-.8),(0,1)]:
            for d in [1,2,8,17]:
                a,b=geometric_price(x,y,d,3)
                p=[(0,0),(1,0),(x,y)]
                self.assertAlmostEqual(normalized_width(p),a)
                self.assertAlmostEqual(shared_index_price(p,d,3),b)

    def test_price(self):
        self.assertAlmostEqual(shared_index_price(self.square,8,2),12)
        self.assertEqual(shared_index_price(self.square,1,9),0)
        self.assertAlmostEqual(shared_index_price(self.square,6),
            shared_index_price(self.square,2)+shared_index_price(self.square,3))

    def test_invalid(self):
        for f,args in [(convex_hull,([],)),(convex_hull,([(math.inf,0)],)),
                       (support,(self.square,math.nan)),(sampled_mean_width,(self.square,0)),
                       (transform,(self.square,-1)),(shared_index_price,(self.square,0)),
                       (shared_index_price,(self.square,2,False))]:
            with self.assertRaises(ValueError): f(*args)

if __name__=='__main__': unittest.main()
