const totalEl = document.getElementById("total");
const entryCountEl = document.getElementById("entry-count");
const avgEl = document.getElementById("avg");
const highestEl = document.getElementById("highest");
const lowestEl = document.getElementById("lowest");
const categoryTable = document.getElementById("category-table");
const topExpensesTable = document.getElementById("top-expenses");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

function renderSummary() {
  if (expenses.length === 0) return;

  // Total, count, avg, highest, lowest
  let total = 0;
  let highest = expenses[0].amount;
  let lowest = expenses[0].amount;

  expenses.forEach((exp) => {
    total += exp.amount;
    if (exp.amount > highest) highest = exp.amount;
    if (exp.amount < lowest) lowest = exp.amount;
  });

  const avg = total / expenses.length;

  totalEl.textContent = total.toFixed(2);
  entryCountEl.textContent = expenses.length;
  avgEl.textContent = avg.toFixed(2);
  highestEl.textContent = highest.toFixed(2);
  lowestEl.textContent = lowest.toFixed(2);

  // Category Table & Chart
  let categoryTotals = {};
  let categoryCounts = {};
  expenses.forEach((exp) => {
    categoryTotals[exp.category] =
      (categoryTotals[exp.category] || 0) + exp.amount;
    categoryCounts[exp.category] = (categoryCounts[exp.category] || 0) + 1;
  });

  // Populate table
  categoryTable.innerHTML = "";
  for (let cat in categoryTotals) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${cat}</td><td>₹${categoryTotals[cat].toFixed(
      2
    )}</td><td>${categoryCounts[cat]}</td><td>₹${(
      categoryTotals[cat] / categoryCounts[cat]
    ).toFixed(2)}</td>`;
    categoryTable.appendChild(tr);
  }

  // Top 5 expenses
  const top5 = [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5);
  topExpensesTable.innerHTML = "";
  top5.forEach((exp) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${exp.category}</td><td>₹${exp.amount.toFixed(
      2
    )}</td><td>${exp.date}</td>`;
    topExpensesTable.appendChild(tr);
  });

  // Chart.js
  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);
  const ctx = document.getElementById("categoryChart").getContext("2d");
  if (window.categoryChartInstance) window.categoryChartInstance.destroy();
  window.categoryChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          label: "Expenses by Category",
          data,
          backgroundColor: [
            "#6a1a1a",
            "#1a6a1a",
            "#1a1a6a",
            "#6a6a1a",
            "#6a1a6a",
            "#1a6a6a",
          ],
          borderWidth: 1,
        },
      ],
    },
    options: { plugins: { legend: { position: "bottom" } } },
  });
}

renderSummary();
