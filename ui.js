"use strict";

const form = document.querySelector("#experiment");
const fields = form.elements;
const results = document.querySelector("#results");
const trace = document.querySelector("#trace");
const formatNumber = new Intl.NumberFormat("ru");
const formatPercent = new Intl.NumberFormat("ru", { style: "percent", maximumFractionDigits: 2 });
const basis = ["Z", "X"];

function run() {
  const count = fields.count.valueAsNumber;
  const interception = fields.interception.valueAsNumber / 100;
  const noise = fields.noise.valueAsNumber / 100;
  const sampleFraction = fields.sample.valueAsNumber / 100;
  const result = BB84.simulate({ count, interception, noise, sampleFraction });
  const expected = BB84.expectedQber(interception, noise);

  const metrics = [
    ["После просеивания", formatNumber.format(result.siftedCount)],
    ["Контрольная выборка", formatNumber.format(result.sampleSize)],
    ["Ошибок в выборке", formatNumber.format(result.sampleErrors)],
    ["Остаток после раскрытия", formatNumber.format(result.remainingCount)],
    ["Измеренный QBER", result.sampleQber === null ? "Нет данных" : formatPercent.format(result.sampleQber)],
    ["Расчётный QBER", formatPercent.format(expected)]
  ];
  const list = document.createElement("dl");
  for (const [label, value] of metrics) {
    const item = document.createElement("div");
    item.append(document.createElement("dt"), document.createElement("dd"));
    item.firstChild.textContent = label;
    item.lastChild.textContent = value;
    list.append(item);
  }
  results.replaceChildren(list);

  trace.replaceChildren(...result.trace.map(row => {
    const line = document.createElement("tr");
    line.dataset.kept = row.kept;
    for (const value of [
      row.index,
      `${basis[row.aliceBasis]} · ${row.alice}`,
      row.intercepted ? basis[row.sentBasis] : "—",
      `${basis[row.bobBasis]} · ${row.bob}`,
      row.kept ? "Сохранён" : "Исключён"
    ]) {
      line.insertCell().textContent = value;
    }
    return line;
  }));
}

form.addEventListener("submit", event => {
  event.preventDefault();
  run();
});

for (const button of document.querySelectorAll("[data-interception]")) {
  button.addEventListener("click", () => {
    fields.interception.value = button.dataset.interception;
    fields.noise.value = button.dataset.noise;
    form.requestSubmit();
  });
}

run();
