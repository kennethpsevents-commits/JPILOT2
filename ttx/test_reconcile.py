import unittest
from reconcile import reconcile
class Checks(unittest.TestCase):
    def setUp(self):
        self.x={'days':[{'events':[dict(type='order',id='42',grossAfterRefund=9800,currency='PLN')]}]}
        self.r={'Name':'#1','Id':'42','Total':'100.00','Refunded Amount':'2.00','Currency':'PLN','Financial Status':'partially_refunded'}
    def test_refund(self):
        self.assertEqual(reconcile(self.x,[self.r]),1)
    def test_duplicate(self):
        self.assertRaises(ValueError,reconcile,self.x,[self.r,self.r])
    def test_bad_amount(self):
        self.assertRaises(ValueError,reconcile,self.x,[dict(self.r,Total='99.00')])
    def test_missing(self):
        self.assertRaises(ValueError,reconcile,self.x,[])
    def test_item(self):
        extra={k:'' for k in self.r}
        self.assertEqual(reconcile(self.x,[self.r,dict(extra,Name='#1')]),1)
