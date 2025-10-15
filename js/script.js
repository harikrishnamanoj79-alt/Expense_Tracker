// Elements
const amount = document.getElementById("amount");
const category = document.getElementById("category");
const addBtn = document.getElementById("add-btn");
const addCategoryBtn = document.getElementById("add-category-btn");
const list = document.getElementById("list");
const totalEl = document.getElementById("total");
const entryCountEl = document.getElementById("entry-count");
const filterSelect = document.getElementById("filter");
const sortSelect = document.getElementById("sort");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// Initialize
renderExpenses();

// Add Expense
addBtn.addEventListener("click", () => {
  if (amount.value === "" || category.value === "") {
    alert("Please fill all fields!");
    return;
  }
  expenses.push({
    amount: parseFloat(amount.value),
    category: category.value,
    date: new Date().toLocaleString(),
  });
  saveAndRender();
  amount.value = "";
  category.value = "";
});

// Add Category
addCategoryBtn.addEventListener("click", () => {
  const newCategory = prompt("Enter new category name:");
  if (
    newCategory &&
    !Array.from(category.options).some((opt) => opt.value === newCategory)
  ) {
    const option = document.createElement("option");
    option.value = newCategory;
    option.textContent = newCategory;
    category.appendChild(option);

    // Also add to filter dropdown
    const filterOption = document.createElement("option");
    filterOption.value = newCategory;
    filterOption.textContent = newCategory;
    filterSelect.appendChild(filterOption);

    category.value = newCategory;
  } else if (newCategory) {
    alert("Category already exists!");
  }
});

// Delete Expense
function deleteExpense(index) {
  if (confirm("Are you sure you want to delete this expense?")) {
    expenses.splice(index, 1);
    saveAndRender();
  }
}

// Save & Render
function saveAndRender() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  renderExpenses();
}

// Render Expenses
function renderExpenses() {
  let filteredExpenses = expenses;

  // Filter
  const filterVal = filterSelect.value;
  if (filterVal !== "All")
    filteredExpenses = filteredExpenses.filter(
      (exp) => exp.category === filterVal
    );

  // Sort
  const sortVal = sortSelect.value;
  if (sortVal === "asc") filteredExpenses.sort((a, b) => a.amount - b.amount);
  else if (sortVal === "desc")
    filteredExpenses.sort((a, b) => b.amount - a.amount);
  else if (sortVal === "latest")
    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
  else if (sortVal === "oldest")
    filteredExpenses.sort((a, b) => new Date(a.date) - new Date(b.date));

  // Render list
  list.innerHTML = "";
  let total = 0;
  let categoryTotals = {};

  filteredExpenses.forEach((exp, index) => {
    categoryTotals[exp.category] =
      (categoryTotals[exp.category] || 0) + exp.amount;

    const li = document.createElement("li");
    li.innerHTML = `
      <span><i class="fas fa-${getIcon(exp.category)}"></i> ${
      exp.category
    } - ₹${exp.amount.toFixed(2)} | ${exp.date}</span>
      <button class="delete-btn" onclick="deleteExpense(${index})">Delete</button>
    `;
    list.appendChild(li);
    total += exp.amount;
  });

  totalEl.textContent = total.toFixed(2);
  entryCountEl.textContent = filteredExpenses.length;

  // Update predefined category totals
  const predefined = ["Food", "Travel", "Shopping", "Bills", "Other"];
  predefined.forEach((cat) => {
    const el = document.getElementById(`${cat.toLowerCase()}-total`);
    if (el) el.textContent = (categoryTotals[cat] || 0).toFixed(2);
  });
}

// Category icon mapping
function getIcon(cat) {
  switch (cat) {
    case "Food":
      return "hamburger";
    case "Travel":
      return "plane";
    case "Shopping":
      return "shopping-cart";
    case "Bills":
      return "file-invoice-dollar";
    default:
      return "money-bill";
  }
}

// Filter / Sort Events
filterSelect.addEventListener("change", renderExpenses);
sortSelect.addEventListener("change", renderExpenses);
