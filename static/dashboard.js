const byId = id => document.getElementById(id);
const states = { Graduate: "Đã tốt nghiệp", Enrolled: "Đang học", Dropout: "Đã bỏ học" };
const terms = ["Học kỳ 1", "Học kỳ 2"];
const colors = ["a", "b", "c"];
const palette = colors.map(key => getComputedStyle(document.documentElement).getPropertyValue("--" + key).trim());
const charts = [];
let csvRows = [];

function number(value, suffix = "") {
  return value === null ? "Chưa có" : value.toLocaleString("vi-VN", {maximumFractionDigits: 2}) + suffix;
}

function table(title, headers, rows) {
  const grid = document.createElement("table");
  grid.createCaption().textContent = title;
  const body = grid.createTBody();
  for (const [index, row] of [headers, ...rows].entries()) {
    const line = index === 0 ? grid.createTHead().insertRow() : body.insertRow();
    row.forEach((value, col) => {
      const cell = document.createElement(index === 0 || col === 0 ? "th" : "td");
      if (index === 0 || col === 0) cell.scope = index === 0 ? "col" : "row";
      cell.textContent = value;
      line.append(cell);
    });
  }
  csvRows.push([title], headers, ...rows, []);
  return grid;
}

function showMetrics(data) {
  byId("metrics").innerHTML = '<div class="metric">Tổng sinh viên<br><strong>' + number(data.total) + '</strong></div>';
  data.outcomes.forEach((item, i) => {
    byId("metrics").innerHTML += `<div class="metric ${colors[i]}"><span class="dot"></span>${states[item.status]}<br><strong>${number(item.count)}</strong> <small>${number(item.share, "%")}</small></div>`;
  });
}

function addToggle(key, name, color, target, chart) {
  const button = document.createElement("button");
  button.className = color;
  button.innerHTML = '<span class="dot"></span>' + name;
  button.setAttribute("aria-pressed", "true");
  button.onclick = () => {
    target.setVisible(!target.visible);
    button.setAttribute("aria-pressed", String(target.visible));
    chart.redraw();
  };
  key.append(button);
}

function panel(id, title, note, headers, rows, type, categories, unit, series, maximum) {
  const box = byId(id);
  box.innerHTML = `<h3>${title}</h3><p></p><div class="chart"></div>
    <div class="key" role="group" aria-label="Bật tắt dữ liệu trên biểu đồ"></div>
    <div class="actions"><button aria-expanded="false">Xem bảng số liệu</button><button>Tải ảnh PNG</button></div>`;
  box.querySelector("p").textContent = note;
  const grid = table(title, headers, rows);
  grid.hidden = true;
  box.append(grid);
  const [toggle, download] = box.querySelectorAll("button");
  toggle.setAttribute("aria-label", "Xem bảng số liệu, " + title);
  download.setAttribute("aria-label", "Tải ảnh PNG, " + title);
  toggle.onclick = () => {
    grid.hidden = !grid.hidden;
    toggle.textContent = grid.hidden ? "Xem bảng số liệu" : "Ẩn bảng số liệu";
    toggle.setAttribute("aria-label", toggle.textContent + ", " + title);
    toggle.setAttribute("aria-expanded", String(!grid.hidden));
  };
  const area = box.querySelector(".chart");
  if (!window.Highcharts) {
    area.textContent = "Thiếu thư viện biểu đồ. Hãy dùng bảng số liệu bên dưới.";
    download.disabled = true;
    grid.hidden = false;
    toggle.hidden = true;
    return;
  }
  const pie = type === "pie";
  const height = type === "bar" ? Math.max(245, categories.length * 39 + 84) : 245;
  const chart = Highcharts.chart(area, {
    chart: {type, height, animation: false, style: {fontFamily: "Segoe UI, Arial, sans-serif"}},
    colors: palette, title: {text: null}, legend: {enabled: false},
    accessibility: {description: note, keyboardNavigation: {enabled: false},
      screenReaderSection: {beforeChartFormat: "", afterChartFormat: ""}},
    lang: {accessibility: {chartContainerLabel: title, svgContainerLabel: title, defaultChartTitle: title}},
    xAxis: {categories, labels: {style: {color: "#203f47", fontSize: "13px"}}},
    yAxis: {min: 0, max: maximum, maxPadding: 0.18, title: {text: unit}, gridLineDashStyle: "Dash",
      labels: {formatter: function () { return number(this.value); }}},
    tooltip: {valueSuffix: " " + unit},
    plotOptions: {
      series: {animation: false, dataLabels: {enabled: true, style: {fontSize: "12px", textOutline: "none", color: "#112e35"}}},
      pie: {innerSize: "62%", ignoreHiddenPoint: false, dataLabels: {distance: 9, format: "{point.custom.share}%"}},
      column: {borderRadius: 5, maxPointWidth: 68, dataLabels: {inside: false, crop: false, overflow: "allow"}},
      line: {lineWidth: 3},
      bar: {dataLabels: {enabled: false}}
    },
    exporting: {enabled: false, local: true, fallbackToExportServer: false,
      chartOptions: {title: {text: title}, legend: {enabled: true}, plotOptions: {pie: {showInLegend: true}}}},
    series
  });
  charts.push(chart);
  const key = box.querySelector(".key");
  const targets = pie ? chart.series[0].points : chart.series;
  targets.forEach((target, i) => addToggle(key, target.name, colors[palette.indexOf(target.color)] || colors[i], target, chart));
  download.onclick = async () => {
    try {
      await chart.exporting.exportChart({type: "image/png", filename: "eduinsight-" + id});
    } catch {
      announce("Không tải được ảnh. Hãy kiểm tra tệp exporting.js hoặc mở bảng số liệu.", true);
    }
  };
}

function showChanges(changes) {
  const box = byId("transition");
  box.innerHTML = "<h3>Điều gì thay đổi từ kỳ 1 sang kỳ 2?</h3>";
  box.innerHTML += `<strong>${number(changes.both)} sinh viên</strong>
    <p>chưa qua môn nào ở cả hai kỳ, trong số ${number(changes.paired)} người đăng ký ở cả hai kỳ.</p>`;
  box.append(table("Kết quả của cùng một nhóm qua hai kỳ", ["Nhóm sinh viên", "Số người"], [
    ["Cả hai kỳ đều chưa qua môn nào", number(changes.both)],
    ["Chỉ kỳ 2 chưa qua môn nào", number(changes.entered)],
    ["Chỉ kỳ 1 chưa qua môn nào", number(changes.left)],
    ["Qua ít nhất một môn ở mỗi kỳ", number(changes.neither)]
  ]));
}

function render(data) {
  showMetrics(data);
  const {terms: stats, programs, outcomes} = data;
  const visible = outcomes.filter(item => item.count > 0);
  const pieData = visible.map(item => ({
    name: states[item.status], y: item.count, custom: {share: number(item.share)}, color: palette[outcomes.indexOf(item)]
  }));
  panel("distribution", "Trạng thái học tập",
    "Tỷ trọng từng trạng thái trong " + number(data.total) + " sinh viên đã chọn. Mỗi người thuộc một trạng thái.",
    ["Trạng thái", "Sinh viên", "Tỷ trọng"], outcomes.map(x => [states[x.status], number(x.count), number(x.share, "%")]),
    "pie", [], "sinh viên", [{name: "Sinh viên", data: pieData}]);

  panel("units", "Đăng ký và qua môn",
    "Tỷ lệ lượt qua môn ở kỳ 1 là " + number(stats[0].rate, "%") + " và kỳ 2 là " + number(stats[1].rate, "%") + ". Một sinh viên có thể đăng ký nhiều môn.",
    ["Học kỳ", "Lượt đăng ký", "Lượt qua", "Tỷ lệ qua"], stats.map((x, i) => [terms[i], number(x.attempts), number(x.passes), number(x.rate, "%")]),
    "column", terms, "lượt", [{name: "Đăng ký", data: stats.map(x => x.attempts)}, {name: "Qua môn", data: stats.map(x => x.passes)}]);

  panel("zero", "Chưa qua môn nào theo từng kỳ",
    "Chỉ xét người đăng ký ít nhất một môn trong kỳ. Tỷ lệ tương ứng là " + number(stats[0].zero_rate, "%") + " và " + number(stats[1].zero_rate, "%") + ".",
    ["Học kỳ", "Có đăng ký", "Chưa qua môn nào", "Tỷ lệ"], stats.map((x, i) => [terms[i], number(x.active), number(x.zero), number(x.zero_rate, "%")]),
    "column", terms, "sinh viên", [{name: "Chưa qua môn nào", data: stats.map(x => x.zero), color: palette[2]}]);
  showChanges(data.changes);

  panel("grades", "Điểm trung bình theo trạng thái",
    "Trung bình cột điểm của mỗi nhóm trên thang 20, tính cả điểm 0 trong tệp. Mỗi dòng có trọng số như nhau.",
    ["Trạng thái", "Số người", ...terms], visible.map(x => [states[x.status], number(x.count), ...x.grades.map(v => number(v))]),
    "line", terms, "điểm", visible.map(x => ({name: states[x.status], data: x.grades, color: palette[outcomes.indexOf(x)]})), 20);

  panel("programs", "Tỷ lệ qua môn theo mã chương trình",
    "Lượt qua chia cho lượt đăng ký của từng mã và học kỳ. Xem cỡ nhóm trong bảng. “Chưa có” nghĩa là không có lượt đăng ký.",
    ["Mã", "Số người", ...terms], programs.map(x => [x.code, number(x.count), ...x.rates.map(v => number(v, "%"))]),
    "bar", programs.map(x => x.code), "%", terms.map((name, i) => ({name, data: programs.map(x => x.rates[i])})), 100);
}

function announce(text, issue = false) {
  byId("message").textContent = text;
  byId("message").classList.toggle("issue", issue);
}

async function loadReport() {
  const filters = ["status", "course", "scholarship"];
  const params = [];
  const labels = [];
  for (const key of filters) {
    const select = byId(key);
    if (select.value) {
      params.push(key + "=" + encodeURIComponent(select.value));
      labels.push(select.selectedOptions[0].textContent);
    }
  }
  const scope = labels.length ? labels.join(" / ") : "Tất cả sinh viên";
  const form = byId("filters");
  if (form.getAttribute("aria-busy") === "true") return;
  form.setAttribute("aria-busy", "true");
  for (const select of form.querySelectorAll("select")) select.disabled = true;
  byId("csv").disabled = true;
  byId("results").hidden = true;
  while (charts.length) charts.pop().destroy();
  csvRows = [["EduInsight", scope]];
  announce("Đang tải dữ liệu…");
  try {
    const directory = document.documentElement.dataset.reports;
    const reportName = filters.map(key => byId(key).value || "all").join("-");
    const url = directory ? directory + "/" + reportName + ".json" : "/api/students?" + params.join("&");
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) {
      announce(data.error, true);
      return;
    }
    const course = byId("course");
    const current = course.value;
    course.length = 1;
    for (const code of data.courses) course.add(new Option("Mã " + code, code));
    course.value = current;
    if (data.total === 0) {
      announce("Không có sinh viên phù hợp. Hãy đổi điều kiện hoặc chọn Đặt lại.", true);
      return;
    }
    byId("results").hidden = false;
    render(data);
    byId("csv").disabled = false;
    announce(scope + " • " + number(data.total) + " sinh viên. Có " + number(data.changes.both) + " người chưa qua môn nào ở cả hai kỳ dù đã đăng ký cả hai kỳ.");
  } catch (error) {
    byId("results").hidden = true;
    console.error(error);
    announce("Không tải được báo cáo. Kiểm tra kết nối hoặc máy chủ rồi chọn Áp dụng.", true);
  } finally {
    form.setAttribute("aria-busy", "false");
    for (const select of form.querySelectorAll("select")) select.disabled = false;
  }
}

function exportCsv() {
  const lines = csvRows.map(row => row.map(value => '"' + value.replaceAll('"', '""') + '"').join(","));
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {type: "text/csv;charset=utf-8"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "eduinsight.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

byId("filters").onsubmit = event => {
  event.preventDefault();
  loadReport();
};
byId("filters").onreset = event => {
  event.preventDefault();
  if (event.target.getAttribute("aria-busy") === "true") return;
  for (const select of event.target.querySelectorAll("select")) select.value = "";
  loadReport();
};
byId("csv").onclick = exportCsv;
loadReport();
