import unittest, random
from collections import defaultdict
from aspirations_v048 import Person, consume
from households import Household
class StagedTests(unittest.TestCase):
    def test_selection_then_purchase(self):
        p=Person({},''); h=Household(40,[0],0,0,0); a={'public':0}; m=defaultdict(float)
        args=(h,{0:p},a,{'furniture':[2,'public']},random.Random(2),0,True,m,{})
        consume(*args,staged=True)
        self.assertEqual(p.dream,'furniture'); self.assertEqual(h.cash,40)
        consume(*args,staged=True)
        self.assertEqual(h.cash,24); self.assertEqual(p.completed,1)
    def test_cash_preserved(self):
        p=Person({},'furniture'); h=Household(10,[0],0,0,0)
        consume(h,{0:p},{'public':0},{'furniture':[1,'public']},random.Random(2),0,True,defaultdict(float),{},staged=True)
        self.assertEqual(p.dream,'furniture'); self.assertEqual(h.cash,10)
