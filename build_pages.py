import itertools
import json
from pathlib import Path

from app import app, STATUS

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "site"


def export_reports():
    client = app.test_client()
    courses = client.get("/api/students").get_json()["courses"]
    groups = itertools.product([""] + STATUS, [""] + courses, ["", "0", "1"])
    for status, course, scholarship in groups:
        filters = {"status": status, "course": course, "scholarship": scholarship}
        query = {key: value for key, value in filters.items() if value}
        response = client.get("/api/students", query_string=query)
        if response.status_code != 200:
            raise ValueError(f"Lỗi API với bộ lọc {query}")
        name = "-".join([status or "all", course or "all", scholarship or "all"])
        payload = json.dumps(response.get_json(), ensure_ascii=False, separators=(",", ":"))
        (SITE / "reports" / (name + ".json")).write_text(payload, encoding="utf-8")


def build():
    (SITE / "reports").mkdir(parents=True, exist_ok=False)
    (SITE / ".nojekyll").touch()
    html = (ROOT / "static/index.html").read_text(encoding="utf-8")
    html = html.replace('/static/vendor/', 'https://cdn.jsdelivr.net/npm/highcharts@12.4.0/')
    for module in ["accessibility", "exporting"]:
        html = html.replace("12.4.0/" + module, "12.4.0/modules/" + module)
    html = html.replace('"/static/', '"./').replace('<html lang="vi">', '<html lang="vi" data-reports="reports">')
    html = html.replace("Báo cáo đào tạo", "Báo cáo tổng hợp từ Flask")
    (SITE / "index.html").write_text(html, encoding="utf-8")
    for name in ["style.css", "dashboard.js"]:
        (SITE / name).write_bytes((ROOT / "static" / name).read_bytes())
    export_reports()


if __name__ == "__main__":
    build()
