from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
PORT = 8000

SALES_DATA = {
    "summary": {
        "revenue": 842500,
        "orders": 6240,
        "customers": 3180,
        "conversion": 6.8,
    },
    "monthlyRevenue": [
        {"label": "Jan", "value": 52000},
        {"label": "Feb", "value": 61000},
        {"label": "Mar", "value": 74000},
        {"label": "Apr", "value": 69000},
        {"label": "May", "value": 88000},
        {"label": "Jun", "value": 93000},
        {"label": "Jul", "value": 97000},
        {"label": "Aug", "value": 105000},
        {"label": "Sep", "value": 99000},
        {"label": "Oct", "value": 116000},
        {"label": "Nov", "value": 124000},
        {"label": "Dec", "value": 138000},
    ],
    "categorySales": [
        {"label": "Electronics", "value": 286000},
        {"label": "Furniture", "value": 174000},
        {"label": "Apparel", "value": 142000},
        {"label": "Beauty", "value": 95000},
        {"label": "Grocery", "value": 76000},
    ],
    "regionalSales": [
        {"label": "North India", "value": 32},
        {"label": "South India", "value": 24},
        {"label": "East India", "value": 19},
        {"label": "West India", "value": 25},
    ],
    "salesVsProfit": [
        {"label": "Q1", "sales": 187000, "profit": 41000},
        {"label": "Q2", "sales": 250000, "profit": 62000},
        {"label": "Q3", "sales": 301000, "profit": 78000},
        {"label": "Q4", "sales": 364000, "profit": 96000},
    ],
    "topProducts": [
        {"label": "Laptop Pro", "value": 126000},
        {"label": "Office Chair", "value": 89000},
        {"label": "Smart Watch", "value": 76000},
        {"label": "Sneakers", "value": 68000},
        {"label": "Skin Serum", "value": 54000},
    ],
}


class SalesDashboardHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.path == "/api/sales":
            payload = json.dumps(SALES_DATA).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return

        if self.path == "/":
            self.path = "/index.html"

        super().do_GET()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("localhost", PORT), SalesDashboardHandler)
    print(f"Sales dashboard running at http://localhost:{PORT}")
    server.serve_forever()
