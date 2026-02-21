/**
 * Storage key used to save tasks in localStorage.
 * Keeping this as a constant avoids typos and makes refactors easier.
 */
const STORAGE_KEY = "todo_vanilla_tasks_v1";

/**
 * Our "single source of truth" for tasks in memory.
 * Each task object shape:
 * {
 *   id: string,        // unique identifier
 *   text: string,      // user input
 *   completed: boolean // completion state
 * }
 */
let tasks = [];

/**
 * Current filter state used for rendering the list.
 * Possible values: "all" | "pending" | "completed"
 */
let activeFilter = "all";

// DOM elements (cached for performance and readability)
const formEl = document.getElementById("todoForm");
const inputEl = document.getElementById("todoInput");
const listEl = document.getElementById("todoList");
const emptyEl = document.getElementById("emptyState");
const countEl = document.getElementById("countText");
const filterButtons = document.querySelectorAll(".filter");

/* -----------------------------
   App bootstrap / initialization
------------------------------ */

/**
 * Initialize the app:
 * 1) Load saved tasks from localStorage (if any).
 * 2) Render UI.
 * 3) Attach event listeners.
 */
function init() {
  tasks = loadTasksFromStorage();
  render();

  formEl.addEventListener("submit", onAddTaskSubmit);

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveFilter(btn.dataset.filter);
    });
  });
}

init();

/* -----------------------------
   Event handlers
------------------------------ */

/**
 * Handle form submission to create a new task.
 */
function onAddTaskSubmit(event) {
  event.preventDefault();

  const text = inputEl.value.trim();
  if (!text) return;

  addTask(text);

  // Reset input for quick consecutive entries
  inputEl.value = "";
  inputEl.focus();
}

/* -----------------------------
   Core actions
------------------------------ */

/**
 * Create and store a new task, then re-render.
 */
function addTask(text) {
  const newTask = {
    id: createId(),
    text,
    completed: false,
  };

  tasks.unshift(newTask); // Add newest on top
  saveTasksToStorage(tasks);
  render();
}

/**
 * Toggle task completion state by id, then re-render.
 */
function toggleTask(id) {
  tasks = tasks.map((t) =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );

  saveTasksToStorage(tasks);
  render();
}

/**
 * Remove a task by id, then re-render.
 */
function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasksToStorage(tasks);
  render();
}

/**
 * Set the filter state and update active button styling, then re-render.
 */
function setActiveFilter(filter) {
  activeFilter = filter;

  // Update UI state for filter buttons (accessibility friendly)
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  render();
}

/* -----------------------------
   Rendering
------------------------------ */

/**
 * Render the list based on:
 * - tasks in memory
 * - current activeFilter
 */
function render() {
  // 1) Filter tasks for rendering
  const visibleTasks = getVisibleTasks(tasks, activeFilter);

  // 2) Update empty state visibility
  emptyEl.hidden = visibleTasks.length !== 0;

  // 3) Update counter
  updateCounter(tasks);

  // 4) Render list (clear then rebuild)
  listEl.innerHTML = "";

  visibleTasks.forEach((task) => {
    const li = createTaskListItem(task);
    listEl.appendChild(li);
  });
}

/**
 * Create a <li> element for a task, including:
 * - checkbox (toggle completion)
 * - text
 * - remove button
 */
function createTaskListItem(task) {
  const li = document.createElement("li");
  li.className = `item ${task.completed ? "is-completed" : ""}`;
  li.dataset.id = task.id;

  // Checkbox
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "item__check";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark task as ${task.completed ? "pending" : "completed"}`);
  checkbox.addEventListener("change", () => toggleTask(task.id));

  // Text
  const p = document.createElement("p");
  p.className = "item__text";
  p.textContent = task.text;

  // Remove button
  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "item__remove";
  removeBtn.textContent = "Remove";
  removeBtn.setAttribute("aria-label", "Remove task");
  removeBtn.addEventListener("click", () => removeTask(task.id));

  li.appendChild(checkbox);
  li.appendChild(p);
  li.appendChild(removeBtn);

  return li;
}

/**
 * Update the counter text (e.g., "3 tasks • 1 completed").
 */
function updateCounter(allTasks) {
  const total = allTasks.length;
  const completed = allTasks.filter((t) => t.completed).length;
  const pending = total - completed;

  // Clear, readable counter for recruiters / users
  if (total === 0) {
    countEl.textContent = "0 tasks";
    return;
  }

  const taskWord = total === 1 ? "task" : "tasks";
  countEl.textContent = `${total} ${taskWord} • ${pending} pending • ${completed} completed`;
}

/**
 * Return tasks based on the active filter selection.
 */
function getVisibleTasks(allTasks, filter) {
  if (filter === "completed") return allTasks.filter((t) => t.completed);
  if (filter === "pending") return allTasks.filter((t) => !t.completed);
  return allTasks;
}

/* -----------------------------
   Persistence (localStorage)
------------------------------ */

/**
 * Save tasks array into localStorage as JSON.
 */
function saveTasksToStorage(tasksToSave) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksToSave));
}

/**
 * Load tasks array from localStorage.
 * If the saved data is missing/corrupted, return an empty array safely.
 */
function loadTasksFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);

    // Basic validation: ensure it's an array of objects with expected fields
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(isValidTask)
      .map((t) => ({
        id: String(t.id),
        text: String(t.text),
        completed: Boolean(t.completed),
      }));
  } catch {
    return [];
  }
}

/**
 * Minimal validation to avoid breaking the UI with invalid stored data.
 */
function isValidTask(task) {
  return (
    task &&
    typeof task === "object" &&
    "id" in task &&
    "text" in task &&
    "completed" in task
  );
}

/* -----------------------------
   Utilities
------------------------------ */

/**
 * Create a simple unique id.
 * Uses crypto.randomUUID() when available (modern browsers),
 * otherwise falls back to a timestamp + random string.
 */
function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `t_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}