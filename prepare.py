from pathlib import Path
import csv
import io
from urllib.request import urlopen
from zipfile import ZipFile

SOURCE = "https://archive.ics.uci.edu/static/public/697/predict+students+dropout+and+academic+success.zip"
ROOT = Path(__file__).resolve().parent
COLUMNS = ["Course", "Scholarship holder", "Target"]
for term in ["1st", "2nd"]:
    for field in ["enrolled", "approved", "grade"]:
        COLUMNS.append(f"Curricular units {term} sem ({field})")


def download_data(destination):
    with urlopen(SOURCE, timeout=60) as response:
        archive = ZipFile(io.BytesIO(response.read()))
    source = archive.read("data.csv").decode("utf-8-sig")
    rows = []
    for student in csv.DictReader(io.StringIO(source), delimiter=";"):
        row = []
        for key in COLUMNS:
            value = student[key]
            if key.endswith("(grade)"):
                value = round(float(value), 8)
            row.append(value)
        rows.append(row)
    if len(rows) != 4424:
        raise ValueError("Số hồ sơ của nguồn UCI đã thay đổi.")
    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open("x", encoding="utf-8", newline="") as output:
        writer = csv.writer(output)
        writer.writerow(["target" if key == "Target" else key for key in COLUMNS])
        writer.writerows(rows)


def prepare():
    data = ROOT / "data/students_dropout_academic_success.csv"
    if not data.exists():
        download_data(data)
    vendor = ROOT / "static/vendor"
    vendor.mkdir(parents=True, exist_ok=True)
    for module in ["highcharts.js", "modules/exporting.js", "modules/accessibility.js"]:
        path = vendor / Path(module).name
        if not path.exists():
            url = "https://cdn.jsdelivr.net/npm/highcharts@12.4.0/" + module
            with urlopen(url, timeout=45) as response:
                content = response.read()
            if b"Highcharts JS v12.4.0" not in content[:150]:
                raise ValueError("Không tải được đúng phiên bản Highcharts.")
            path.write_bytes(content)
    print("Đã chuẩn bị dữ liệu và thư viện cho EduInsight.")


if __name__ == "__main__":
    prepare()
