import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={"/api/*": {"origins": ["http://localhost:8080", "http://127.0.0.1:8080"]}})

DATA = app.root_path + "/data/students_dropout_academic_success.csv"
STATUS = ["Graduate", "Enrolled", "Dropout"]
TERMS = ["1st", "2nd"]


def read_students():
    names = {"Course": "course", "Scholarship holder": "scholarship", "target": "status"}
    for term in TERMS:
        for field in ["enrolled", "approved", "grade"]:
            names[f"Curricular units {term} sem ({field})"] = f"{term}_{field}"

    students = pd.read_csv(DATA, usecols=list(names), dtype=str).rename(columns=names)
    if students.empty or students.isna().any().any():
        raise ValueError("Thiếu dữ liệu")
    for key in ["course", "scholarship", "status"]:
        students[key] = students[key].str.strip()
    if not students["course"].str.fullmatch("[0-9]+").all():
        raise ValueError("Sai mã chương trình")
    if not students["scholarship"].isin(["0", "1"]).all() or not students["status"].isin(STATUS).all():
        raise ValueError("Sai mã học bổng hoặc trạng thái")
    for term in TERMS:
        for field in ["enrolled", "approved", "grade"]:
            column = f"{term}_{field}"
            students[column] = pd.to_numeric(students[column])
            values = students[column]
            if field == "grade":
                if not values.between(0, 20).all():
                    raise ValueError("Điểm ngoài thang 20")
            elif not ((values >= 0) & (values % 1 == 0)).all():
                raise ValueError("Số lượt không hợp lệ")
        if (students[f"{term}_approved"] > students[f"{term}_enrolled"]).any():
            raise ValueError("Lượt qua vượt lượt đăng ký")
    return students


def percent(part, total):
    if total == 0:
        return None
    return round(100 * part / total, 2)


def term_summary(group, term):
    enrolled = group[f"{term}_enrolled"]
    approved = group[f"{term}_approved"]
    attempts = int(enrolled.sum())
    passes = int(approved.sum())
    active = int((enrolled > 0).sum())
    zero = int(((enrolled > 0) & (approved == 0)).sum())
    return {
        "attempts": attempts, "passes": passes, "rate": percent(passes, attempts),
        "active": active, "zero": zero, "zero_rate": percent(zero, active)
    }


def changes(group):
    paired = group[(group["1st_enrolled"] > 0) & (group["2nd_enrolled"] > 0)]
    first = paired["1st_approved"] == 0
    second = paired["2nd_approved"] == 0
    return {
        "paired": len(paired),
        "both": int((first & second).sum()),
        "entered": int((~first & second).sum()),
        "left": int((first & ~second).sum()),
        "neither": int((~first & ~second).sum())
    }


def report(group):
    outcomes = []
    for status in STATUS:
        subset = group[group["status"] == status]
        grades = []
        for term in TERMS:
            grades.append(round(float(subset[f"{term}_grade"].mean()), 2) if len(subset) else None)
        outcomes.append({"status": status, "count": len(subset), "share": percent(len(subset), len(group)), "grades": grades})

    programs = []
    for code in sorted(set(group["course"]), key=int):
        subset = group[group["course"] == code]
        rates = []
        for term in TERMS:
            rates.append(percent(int(subset[f"{term}_approved"].sum()), int(subset[f"{term}_enrolled"].sum())))
        programs.append({"code": code, "count": len(subset), "rates": rates})

    return {
        "total": len(group), "outcomes": outcomes, "programs": programs,
        "terms": [term_summary(group, term) for term in TERMS], "changes": changes(group)
    }


@app.route("/")
def home():
    return app.send_static_file("index.html")


@app.route("/api/students")
def students_api():
    try:
        group = read_students()
    except OSError:
        return jsonify(error="Không đọc được CSV. Kiểm tra tệp trong thư mục data rồi thử lại."), 503
    except ValueError:
        return jsonify(error="Dữ liệu không hợp lệ. Kiểm tra tên cột, ô thiếu và giá trị trong CSV."), 422

    courses = sorted(set(group["course"]), key=int)
    choices = {"status": STATUS, "course": courses, "scholarship": ["0", "1"]}
    for key in request.args:
        value = request.args.get(key)
        if key not in choices or len(request.args.getlist(key)) != 1 or value not in choices[key]:
            return jsonify(error="Bộ lọc không hợp lệ. Hãy đặt lại bộ lọc."), 400
        group = group[group[key] == value]

    result = report(group)
    result["courses"] = courses
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8080, debug=False)
