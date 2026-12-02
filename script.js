// ---------- Get the elements from the page ----------
const taskInput = document.getElementById("task-input");
const addButton = document.getElementById("add-button");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const taskCounter = document.getElementById("task-counter");
const clearDoneButton = document.getElementById("clear-done-button");
const darkModeButton = document.getElementById("dark-mode-button");
const filterButtons = document.querySelectorAll(".filter-button");

// ---------- Data ----------
// Each task looks like: { id: 123, text: "Buy milk", done: false }
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all"; // "all", "active" or "done"

// ---------- Save to the browser so tasks stay after refresh ----------
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ---------- Add, toggle, delete ----------
function addTask() {
  const text = taskInput.value.trim();
  if (text === "") return; // ignore empty input

  tasks.push({ id: Date.now(), text: text, done: false });
  taskInput.value = "";
  saveTasks();
  showTasks();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  task.done = !task.done;
  saveTasks();
  showTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  showTasks();
}

function clearDoneTasks() {
  tasks = tasks.filter((t) => !t.done);
  saveTasks();
  showTasks();
}

// ---------- Show the tasks on the page ----------
function showTasks() {
  taskList.innerHTML = "";

  // Pick which tasks to display based on the filter
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  visibleTasks.forEach((task, index) => {
    const item = document.createElement("li");
    item.className = "task-item" + (task.done ? " done" : "");

    // Number (1, 2, 3 ...)
    const number = document.createElement("span");
    number.className = "task-number";
    number.textContent = index + 1 + ".";

    // Checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    // Task text (textContent keeps it safe from HTML injection)
    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "✕";
    deleteButton.setAttribute("aria-label", "Delete task");
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(number, checkbox, text, deleteButton);
    taskList.appendChild(item);
  });

  // Empty message, counter and clear button
  emptyMessage.style.display = visibleTasks.length === 0 ? "block" : "none";

  const tasksLeft = tasks.filter((t) => !t.done).length;
  taskCounter.textContent = tasksLeft + (tasksLeft === 1 ? " task left" : " tasks left");

  clearDoneButton.style.display = tasks.some((t) => t.done) ? "inline" : "none";
}

// ---------- Filters ----------
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    showTasks();
  });
});

// ---------- Dark mode ----------
function setDarkMode(isDark) {
  document.body.classList.toggle("dark", isDark);
  darkModeButton.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("darkMode", isDark);
}

darkModeButton.addEventListener("click", () => {
  setDarkMode(!document.body.classList.contains("dark"));
});

// ---------- Events ----------
addButton.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addTask();
});
clearDoneButton.addEventListener("click", clearDoneTasks);

// ---------- Start the app ----------
setDarkMode(localStorage.getItem("darkMode") === "true");
showTasks();
