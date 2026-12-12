"""Cross-check a TTX extract against a Shopify orders CSV. Never upload customer data."""
import csv, json, sys
from decimal import Decimal
from pathlib import Path

def cents(raw):
    amount = Decimal(raw)*100
    if not amount.is_finite() or amount < 0 or int(amount)!=amount:
        raise ValueError('invalid amount')
    return int(amount)

def reconcile(data, rows):
    expected,actual={},{}
    for row in rows:
        key=row['Id'].strip()
        if not key and all(not row[k].strip() for k in ('Total','Financial Status','Refunded Amount')):
            if not expected or row['Name']!=previous:
                raise ValueError('unmatched line item')
            continue
        if not key or key in expected or row['Currency']!='PLN' or row['Financial Status'] not in ('paid','partially_refunded','refunded'):
            raise ValueError('order scope')
        previous=row['Name']
        expected[key]=cents(row['Total'])-cents(row['Refunded Amount'])
        if expected[key]<0: raise ValueError('refund exceeds total')
    for day in data['days']:
        for e in day['events']:
            if e['type']!='order': continue
            if e['id'] in actual or e['currency']!='PLN' or type(e['grossAfterRefund']) is not int:
                raise ValueError('order mismatch')
            actual[e['id']]=e['grossAfterRefund']
    if not actual or actual!=expected: raise ValueError('no matching order set')
    return len(actual)

if __name__=='__main__':
    try:
        with open(sys.argv[2],encoding='utf-8-sig',newline='') as f:
            count=reconcile(json.loads(Path(sys.argv[1]).read_text(encoding='utf-8')),csv.DictReader(f))
        print(count,'orders gecontroleerd op ID en totaal na terugbetalingen. Kosten en toewijzing niet geverifieerd.')
    except Exception:
        sys.exit('Controle geblokkeerd. Controleer exportkolommen, orderstatus, selectie, ID, valuta en bedragen.')
