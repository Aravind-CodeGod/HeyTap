"""CSV serialisation helpers using only Python's standard library."""
from io import StringIO
import csv

def build_csv(rows, fields):
    output = StringIO(newline='')
    writer = csv.DictWriter(output, fieldnames=fields, extrasaction='ignore', restval='')
    writer.writeheader()
    for row in rows:
        values = dict(row)
        if isinstance(values.get('seats'), list): values['seats'] = ', '.join(values['seats'])
        writer.writerow(values)
    return '\ufeff' + output.getvalue()
