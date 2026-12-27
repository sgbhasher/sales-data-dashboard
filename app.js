const chartColors = {
  blue: "#2563eb",
  teal: "#0f9f8f",
  amber: "#d97706",
  rose: "#e11d48",
  green: "#16a34a",
  ink: "#1e293b",
  muted: "#64748b",
  grid: "#d9e0ea"
};

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

const number = new Intl.NumberFormat("en-IN");

const fallbackData = {
  summary: {
    revenue: 842500,
    orders: 6240,
    customers: 3180,
    conversion: 6.8
  },
  monthlyRevenue: [
    { label: "Jan", value: 52000 },
    { label: "Feb", value: 61000 },
    { label: "Mar", value: 74000 },
    { label: "Apr", value: 69000 },
    { label: "May", value: 88000 },
    { label: "Jun", value: 93000 },
    { label: "Jul", value: 97000 },
    { label: "Aug", value: 105000 },
    { label: "Sep", value: 99000 },
    { label: "Oct", value: 116000 },
    { label: "Nov", value: 124000 },
    { label: "Dec", value: 138000 }
  ],
  categorySales: [
    { label: "Electronics", value: 286000 },
    { label: "Furniture", value: 174000 },
    { label: "Apparel", value: 142000 },
    { label: "Beauty", value: 95000 },
    { label: "Grocery", value: 76000 }
  ],
  regionalSales: [
    { label: "North India", value: 32 },
    { label: "South India", value: 24 },
    { label: "East India", value: 19 },
    { label: "West India", value: 25 }
  ],
  salesVsProfit: [
    { label: "Q1", sales: 187000, profit: 41000 },
    { label: "Q2", sales: 250000, profit: 62000 },
    { label: "Q3", sales: 301000, profit: 78000 },
    { label: "Q4", sales: 364000, profit: 96000 }
  ],
  topProducts: [
    { label: "Laptop Pro", value: 126000 },
    { label: "Office Chair", value: 89000 },
    { label: "Smart Watch", value: 76000 },
    { label: "Sneakers", value: 68000 },
    { label: "Skin Serum", value: 54000 }
  ]
};

let currentData = cloneData(fallbackData);

function cloneData(data) {
  return JSON.parse(JSON.stringify(data));
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function saveData(data) {
  localStorage.setItem("salesDashboardData", JSON.stringify(data));
}

function setupCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const displayHeight = Number(canvas.dataset.height || canvas.getAttribute("height") || 260);
  canvas.dataset.height = displayHeight;
  canvas.style.height = `${displayHeight}px`;
  canvas.width = rect.width * ratio;
  canvas.height = displayHeight * ratio;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width: rect.width, height: displayHeight };
}

function drawAxes(ctx, area, labels, maxValue) {
  ctx.strokeStyle = chartColors.grid;
  ctx.lineWidth = 1;
  ctx.fillStyle = chartColors.muted;
  ctx.font = "12px Segoe UI, Arial";

  for (let i = 0; i <= 4; i++) {
    const y = area.bottom - (area.height * i) / 4;
    ctx.beginPath();
    ctx.moveTo(area.left, y);
    ctx.lineTo(area.right, y);
    ctx.stroke();
  }

  labels.forEach((label, index) => {
    const x = area.left + (area.width * index) / Math.max(labels.length - 1, 1);
    ctx.fillText(label, x - 10, area.bottom + 22);
  });

  ctx.fillText(money.format(maxValue), area.left, area.top - 8);
}

function drawLineChart(canvas, data) {
  const { ctx, width, height } = setupCanvas(canvas);
  const area = { left: 48, right: width - 18, top: 34, bottom: height - 38 };
  area.width = area.right - area.left;
  area.height = area.bottom - area.top;
  const maxValue = Math.max(1, ...data.map(item => item.value)) * 1.12;

  ctx.clearRect(0, 0, width, height);
  drawAxes(ctx, area, data.map(item => item.label), maxValue);

  const points = data.map((item, index) => ({
    x: area.left + (area.width * index) / (data.length - 1),
    y: area.bottom - (item.value / maxValue) * area.height
  }));

  const gradient = ctx.createLinearGradient(0, area.top, 0, area.bottom);
  gradient.addColorStop(0, "rgba(37, 99, 235, 0.25)");
  gradient.addColorStop(1, "rgba(37, 99, 235, 0)");

  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.lineTo(area.right, area.bottom);
  ctx.lineTo(area.left, area.bottom);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.strokeStyle = chartColors.blue;
  ctx.lineWidth = 3;
  ctx.stroke();

  points.forEach(point => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.strokeStyle = chartColors.blue;
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

function drawBarChart(canvas, data) {
  const { ctx, width, height } = setupCanvas(canvas);
  const area = { left: 42, right: width - 18, top: 24, bottom: height - 42 };
  area.width = area.right - area.left;
  area.height = area.bottom - area.top;
  const maxValue = Math.max(1, ...data.map(item => item.value)) * 1.15;
  const gap = 13;
  const barWidth = (area.width - gap * (data.length - 1)) / data.length;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = chartColors.muted;
  ctx.font = "12px Segoe UI, Arial";

  data.forEach((item, index) => {
    const x = area.left + index * (barWidth + gap);
    const barHeight = (item.value / maxValue) * area.height;
    const y = area.bottom - barHeight;
    ctx.fillStyle = [chartColors.blue, chartColors.teal, chartColors.amber, chartColors.rose, chartColors.green][index];
    roundedRect(ctx, x, y, barWidth, barHeight, 7);
    ctx.fill();
    ctx.fillStyle = chartColors.muted;
    ctx.fillText(item.label.slice(0, 8), x, area.bottom + 22);
  });
}

function drawDonutChart(canvas, data) {
  const { ctx, width, height } = setupCanvas(canvas);
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const centerX = width * 0.38;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.28;
  const colors = [chartColors.blue, chartColors.teal, chartColors.amber, chartColors.rose];
  let start = -Math.PI / 2;

  ctx.clearRect(0, 0, width, height);
  data.forEach((item, index) => {
    const angle = (item.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, start, start + angle);
    ctx.arc(centerX, centerY, radius * 0.56, start + angle, start, true);
    ctx.closePath();
    ctx.fillStyle = colors[index];
    ctx.fill();
    start += angle;
  });

  ctx.fillStyle = chartColors.ink;
  ctx.font = "700 20px Segoe UI, Arial";
  ctx.textAlign = "center";
  ctx.fillText("100%", centerX, centerY + 7);

  ctx.textAlign = "left";
  ctx.font = "13px Segoe UI, Arial";
  data.forEach((item, index) => {
    const y = 58 + index * 30;
    ctx.fillStyle = colors[index];
    roundedRect(ctx, width * 0.68, y - 11, 13, 13, 4);
    ctx.fill();
    ctx.fillStyle = chartColors.ink;
    ctx.fillText(`${item.label} ${item.value}%`, width * 0.68 + 22, y);
  });
}

function drawComboChart(canvas, data) {
  const { ctx, width, height } = setupCanvas(canvas);
  const area = { left: 48, right: width - 18, top: 24, bottom: height - 42 };
  area.width = area.right - area.left;
  area.height = area.bottom - area.top;
  const maxValue = Math.max(1, ...data.map(item => item.sales), ...data.map(item => item.profit)) * 1.15;
  const groupWidth = area.width / data.length;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = chartColors.muted;
  ctx.font = "12px Segoe UI, Arial";

  data.forEach((item, index) => {
    const x = area.left + index * groupWidth + groupWidth * 0.25;
    const salesHeight = (item.sales / maxValue) * area.height;
    const profitHeight = (item.profit / maxValue) * area.height;
    ctx.fillStyle = chartColors.blue;
    roundedRect(ctx, x, area.bottom - salesHeight, groupWidth * 0.2, salesHeight, 6);
    ctx.fill();
    ctx.fillStyle = chartColors.green;
    roundedRect(ctx, x + groupWidth * 0.24, area.bottom - profitHeight, groupWidth * 0.2, profitHeight, 6);
    ctx.fill();
    ctx.fillStyle = chartColors.muted;
    ctx.fillText(item.label, x + 8, area.bottom + 22);
  });

  drawLegend(ctx, area.left, 22, [
    ["Sales", chartColors.blue],
    ["Profit", chartColors.green]
  ]);
}

function drawHorizontalChart(canvas, data) {
  const { ctx, width, height } = setupCanvas(canvas);
  const area = { left: 112, right: width - 22, top: 24, bottom: height - 20 };
  area.width = area.right - area.left;
  const maxValue = Math.max(1, ...data.map(item => item.value)) * 1.12;
  const rowHeight = (area.bottom - area.top) / data.length;

  ctx.clearRect(0, 0, width, height);
  ctx.font = "13px Segoe UI, Arial";

  data.forEach((item, index) => {
    const y = area.top + index * rowHeight + 9;
    const barWidth = (item.value / maxValue) * area.width;
    ctx.fillStyle = chartColors.ink;
    ctx.fillText(item.label, 8, y + 14);
    ctx.fillStyle = index % 2 ? chartColors.teal : chartColors.amber;
    roundedRect(ctx, area.left, y, barWidth, 20, 6);
    ctx.fill();
    ctx.fillStyle = chartColors.muted;
    ctx.fillText(money.format(item.value), area.left + barWidth + 8, y + 15);
  });
}

function drawLegend(ctx, x, y, items) {
  ctx.font = "12px Segoe UI, Arial";
  items.forEach(([label, color], index) => {
    const offset = index * 78;
    ctx.fillStyle = color;
    roundedRect(ctx, x + offset, y - 10, 12, 12, 4);
    ctx.fill();
    ctx.fillStyle = chartColors.muted;
    ctx.fillText(label, x + offset + 18, y);
  });
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function updateMetrics(summary) {
  document.getElementById("revenueMetric").textContent = money.format(summary.revenue);
  document.getElementById("ordersMetric").textContent = number.format(summary.orders);
  document.getElementById("customersMetric").textContent = number.format(summary.customers);
  document.getElementById("conversionMetric").textContent = `${summary.conversion}%`;
}

function renderDashboard(data) {
  updateMetrics(data.summary);
  drawLineChart(document.getElementById("lineChart"), data.monthlyRevenue);
  drawBarChart(document.getElementById("barChart"), data.categorySales);
  drawDonutChart(document.getElementById("donutChart"), data.regionalSales);
  drawComboChart(document.getElementById("comboChart"), data.salesVsProfit);
  drawHorizontalChart(document.getElementById("horizontalChart"), data.topProducts);
}

function rerenderAndSave() {
  renderDashboard(currentData);
  saveData(currentData);
}

function createNumberField(label, value, onInput, step = 1) {
  const field = document.createElement("div");
  field.className = "input-field";

  const fieldLabel = document.createElement("label");
  fieldLabel.textContent = label;

  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = String(step);
  input.value = value;
  input.addEventListener("input", () => {
    onInput(toNumber(input.value));
    rerenderAndSave();
  });

  field.append(fieldLabel, input);
  return field;
}

function buildSeriesInputs(containerId, items, valueKey = "value", step = 1) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  items.forEach(item => {
    container.append(createNumberField(item.label, item[valueKey], value => {
      item[valueKey] = value;
    }, step));
  });
}

function buildProfitInputs(data) {
  const container = document.getElementById("profitInputs");
  container.innerHTML = "";

  data.forEach(item => {
    container.append(createNumberField(`${item.label} Sales`, item.sales, value => {
      item.sales = value;
    }));
    container.append(createNumberField(`${item.label} Profit`, item.profit, value => {
      item.profit = value;
    }));
  });
}

function buildSummaryInputs(summary) {
  const container = document.getElementById("summaryInputs");
  container.innerHTML = "";

  container.append(
    createNumberField("Total revenue", summary.revenue, value => {
      summary.revenue = value;
    }),
    createNumberField("Orders", summary.orders, value => {
      summary.orders = value;
    }),
    createNumberField("Customers", summary.customers, value => {
      summary.customers = value;
    }),
    createNumberField("Conversion %", summary.conversion, value => {
      summary.conversion = value;
    }, 0.1)
  );
}

function buildEditor(data) {
  buildSummaryInputs(data.summary);
  buildSeriesInputs("monthlyInputs", data.monthlyRevenue);
  buildSeriesInputs("categoryInputs", data.categorySales);
  buildSeriesInputs("regionalInputs", data.regionalSales, "value", 0.1);
  buildProfitInputs(data.salesVsProfit);
  buildSeriesInputs("productInputs", data.topProducts);
}

function resetData() {
  currentData = cloneData(fallbackData);
  buildEditor(currentData);
  rerenderAndSave();
}

async function loadDashboard() {
  currentData = cloneData(fallbackData);

  try {
    const response = await fetch("/api/sales");
    if (response.ok) {
      currentData = await response.json();
    }
  } catch (error) {
    currentData = cloneData(fallbackData);
  }

  try {
    const savedData = localStorage.getItem("salesDashboardData");
    if (savedData) {
      currentData = JSON.parse(savedData);
    }
  } catch (error) {
    currentData = cloneData(fallbackData);
  }

  buildEditor(currentData);
  renderDashboard(currentData);
  window.addEventListener("resize", () => renderDashboard(currentData));
}

const resetButton = document.getElementById("resetData");
if (resetButton) {
  resetButton.addEventListener("click", resetData);
}

document.getElementById("periodFilter").addEventListener("change", event => {
  document.body.dataset.period = event.target.value;
});

loadDashboard();
