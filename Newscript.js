
/* =========================================
   TASKFLOW — PREMIUM DASHBOARD
   Week 3: Saving Tasks & Importing Data
========================================= */


/* 1. SELECT HTML ELEMENTS */

const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskStatus = document.getElementById("taskStatus");
const taskDueDate = document.getElementById("taskDueDate");

// Workspace completion elements
const completionPercent = document.getElementById("completionPercent");
const completionProgress = document.getElementById("completionProgress");
const completionProgressBar = document.getElementById("completionProgressBar");
const completionSummary = document.getElementById("completionSummary");

const openTaskModalBtn = document.getElementById("openTaskModalBtn");
const closeTaskModalBtn = document.getElementById("closeTaskModalBtn");
const cancelTaskBtn = document.getElementById("cancelTaskBtn");

const todoList = document.getElementById("todoList");
const progressList = document.getElementById("progressList");
const doneList = document.getElementById("doneList");

const taskSearch = document.getElementById("taskSearch");
const priorityFilter = document.getElementById("priorityFilter");
const importTasksBtn = document.getElementById("importTasksBtn");

const totalTasks = document.getElementById("totalTasks");
const inProgress = document.getElementById("inProgress");
const completed = document.getElementById("completed");

const todoCount = document.getElementById("todoCount");
const columnProgressCount = document.getElementById("columnProgressCount");
const columnDoneCount = document.getElementById("columnDoneCount");

const saveStatus = document.getElementById("saveStatus");
const toastRegion = document.getElementById("toastRegion");

const exportTasksBtn = document.getElementById("exportTasksBtn");
const clearTasksBtn = document.getElementById("clearTasksBtn");

const calendarAddBtn = document.getElementById("calendarAddBtn");

const sidebar = document.getElementById("sidebar");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");

const breadcrumbCurrent = document.getElementById("breadcrumbCurrent");
const todayLabel = document.getElementById("todayLabel");


/* 2. TASK DATA */

let tasks = [];

const STORAGE_KEY = "taskflow_tasks";
const OLD_STORAGE_KEY = "tasks";

const API_URL =
    "https://jsonplaceholder.typicode.com/todos?_limit=5";
/* WEEK 4 — TASK DEADLINE STATUS */

function getDeadlineStatus(dueDate) {
    if (!dueDate) return "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadline = new Date(`${dueDate}T00:00:00`);
    deadline.setHours(0, 0, 0, 0);

    if (deadline < today) {
        return "overdue";
    }

    if (deadline.getTime() === today.getTime()) {
        return "due-today";
    }

    return "upcoming";
}


/* 3. HELPER FUNCTIONS */

function generateId() {
    return Date.now().toString() +
        Math.random().toString(36).slice(2, 8);
}


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


function normalizeStatus(status) {
    if (status === "doing" || status === "in-progress") {
        return "progress";
    }

    if (["todo", "progress", "done"].includes(status)) {
        return status;
    }

    return "todo";
}


function showToast(message) {
    if (!toastRegion) return;

    const toast = document.createElement("div");

    toast.className = "toast";
    toast.textContent = message;

    toastRegion.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3500);
}


/* 4. SAVE TASKS */

function saveTasks() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

        if (saveStatus) {
            saveStatus.textContent = "All changes saved";
        }

    } catch (error) {
        console.error("Unable to save tasks:", error);

        if (saveStatus) {
            saveStatus.textContent = "Unable to save changes";
        }

        showToast("Your tasks could not be saved.");
    }
}


/* 5. LOAD TASKS */

function loadTasks() {
    try {
        let savedTasks = localStorage.getItem(STORAGE_KEY);

        // Support tasks saved by the previous version.
        if (!savedTasks) {
            savedTasks = localStorage.getItem(OLD_STORAGE_KEY);

            if (savedTasks) {
                localStorage.setItem(STORAGE_KEY, savedTasks);
            }
        }

        if (!savedTasks) {
            tasks = [];
            return;
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            tasks = [];
            return;
        }

        tasks = parsedTasks
            .filter(task =>
                task &&
                typeof task.title === "string"
            )
            .map(task => ({
                ...task,
                id: task.id ?? generateId(),
                title: task.title,
                description: task.description ?? "",
                priority: ["low", "medium", "high"].includes(task.priority)
                    ? task.priority
                    : "medium",
                status: normalizeStatus(task.status),
                createdAt: task.createdAt ?? "Previously saved"
            }));

    } catch (error) {
        console.error("Unable to load saved tasks:", error);

        tasks = [];

        showToast("Saved tasks could not be loaded.");
    }
}


/* 6. CREATE TASK CARD */

function createTaskCard(task) {
    const card = document.createElement("article");

    card.className = `task-card priority-${task.priority}`;
  card.draggable = true;
card.dataset.taskId = task.id;
    const safeTitle = escapeHTML(task.title);
    const safeDescription = escapeHTML(task.description);
    const safePriority = escapeHTML(task.priority);
    const safeDate = escapeHTML(task.createdAt);
  const deadlineStatus = getDeadlineStatus(task.dueDate);

let deadlineLabel = "";

if (deadlineStatus === "overdue" && task.status !== "done") {
    deadlineLabel = "Overdue";
} else if (deadlineStatus === "due-today" && task.status !== "done") {
    deadlineLabel = "Due Today";
} else if (deadlineStatus === "upcoming" && task.status !== "done") {
    deadlineLabel = `Due: ${escapeHTML(task.dueDate)}`;
}

    let moveButton = "";

    if (task.status === "todo") {
        moveButton = `
            <button
                class="task-action"
                data-action="move"
                data-id="${escapeHTML(task.id)}"
                type="button"
            >
                Start →
            </button>
        `;
    } else if (task.status === "progress") {
        moveButton = `
            <button
                class="task-action"
                data-action="move"
                data-id="${escapeHTML(task.id)}"
                type="button"
            >
                Complete →
            </button>
        `;
    } else {
        moveButton = `
            <button
                class="task-action"
                data-action="reopen"
                data-id="${escapeHTML(task.id)}"
                type="button"
            >
                Reopen
            </button>
        `;
    }

    card.innerHTML = `
        <span class="priority-badge priority-${safePriority}">
            ${safePriority} priority
        </span>

        <h4>${safeTitle}</h4>

        <p class="task-description">
            ${safeDescription || "No description provided."}
        </p>
        ${deadlineLabel ? `
    <span class="deadline-badge deadline-${deadlineStatus}">
        ${deadlineLabel}
    </span>
` : ""}

        <div class="task-card-footer">

            <span class="task-date">
                ${safeDate}
            </span>

            <div class="task-actions">

                ${moveButton}

                <button
                    class="task-action"
                    data-action="delete"
                    data-id="${escapeHTML(task.id)}"
                    type="button"
                >
                    Delete
                </button>

            </div>

        </div>
    `;

    return card;
}


/* 7. RENDER TASKS */

function renderTasks() {
    if (!todoList || !progressList || !doneList) return;

    todoList.innerHTML = "";
    progressList.innerHTML = "";
    doneList.innerHTML = "";

    const searchText = taskSearch
        ? taskSearch.value.toLowerCase().trim()
        : "";

    const selectedPriority = priorityFilter
        ? priorityFilter.value
        : "all";

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            (task.description || "").toLowerCase().includes(searchText);

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        return matchesSearch && matchesPriority;
    });

    filteredTasks.forEach(task => {
        const card = createTaskCard(task);

        if (task.status === "todo") {
            todoList.appendChild(card);
        } else if (task.status === "progress") {
            progressList.appendChild(card);
        } else {
            doneList.appendChild(card);
        }
    });

    updateStatistics();

    updateEmptyStates();
}

/* WEEK 4 — DRAG AND DROP */

let draggedTaskId = null;

const kanbanColumns = document.querySelectorAll(".kanban-column");

function clearDragHighlights() {
    kanbanColumns.forEach(column => {
        column.classList.remove("drag-over");
    });
}

// Start dragging a task
document.addEventListener("dragstart", event => {
    const card = event.target.closest(".task-card");

    if (!card) return;

    // Keep buttons clickable rather than draggable.
    if (event.target.closest("button")) {
        event.preventDefault();
        return;
    }

    draggedTaskId = card.dataset.taskId;

    event.dataTransfer.setData(
        "text/plain",
        draggedTaskId
    );

    event.dataTransfer.effectAllowed = "move";

    card.classList.add("dragging");
});

// Allow tasks to be dropped into columns
kanbanColumns.forEach(column => {

    column.addEventListener("dragover", event => {
        event.preventDefault();

        event.dataTransfer.dropEffect = "move";

        column.classList.add("drag-over");
    });

    // Remove highlight when leaving a column
    column.addEventListener("dragleave", event => {

        if (!column.contains(event.relatedTarget)) {
            column.classList.remove("drag-over");
        }

    });

    // Handle the dropped task
    column.addEventListener("drop", event => {

        event.preventDefault();

        const taskId = event.dataTransfer.getData("text/plain")
            || draggedTaskId;

        let newStatus = null;

        if (column.contains(todoList)) {
            newStatus = "todo";
        } else if (column.contains(progressList)) {
            newStatus = "progress";
        } else if (column.contains(doneList)) {
            newStatus = "done";
        }

        const task = tasks.find(
            item => String(item.id) === String(taskId)
        );

        clearDragHighlights();

        if (!task || !newStatus) return;

        if (task.status === newStatus) return;

        task.status = newStatus;

        saveTasks();
        renderTasks();

        showToast("Task moved successfully.");

        draggedTaskId = null;
    });

});

// Clean up after dragging
document.addEventListener("dragend", event => {

    const card = event.target.closest(".task-card");

    if (card) {
        card.classList.remove("dragging");
    }

    clearDragHighlights();

    draggedTaskId = null;
});


/* 8. EMPTY COLUMN MESSAGES */

function updateEmptyStates() {
    const columns = [
        { element: todoList, status: "todo" },
        { element: progressList, status: "progress" },
        { element: doneList, status: "done" }
    ];

    columns.forEach(column => {
        if (column.element.children.length === 0) {
            const emptyMessage = document.createElement("p");

            emptyMessage.className = "empty-state";
            emptyMessage.textContent = "No tasks to display.";

            column.element.appendChild(emptyMessage);
        }
    });
}


/* 9. UPDATE STATISTICS */

function updateStatistics() {
    const todoTasks = tasks.filter(
        task => task.status === "todo"
    ).length;

    const progressTasks = tasks.filter(
        task => task.status === "progress"
    ).length;

    const doneTasks = tasks.filter(
        task => task.status === "done"
    ).length;

    if (totalTasks) {
        totalTasks.textContent = tasks.length;
    }

    if (inProgress) {
        inProgress.textContent = progressTasks;
    }

    if (completed) {
        completed.textContent = doneTasks;
    }

    if (todoCount) {
        todoCount.textContent = todoTasks;
    }

    if (columnProgressCount) {
        columnProgressCount.textContent = progressTasks;
    }

    if (columnDoneCount) {
        columnDoneCount.textContent = doneTasks;
    }
    updateCompletionProgress();
}

  


/* WEEK 4 — WORKSPACE COMPLETION */

function updateCompletionProgress() {

    const total = tasks.length;

    const completedTasks = tasks.filter(
        task => task.status === "done"
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completedTasks / total) * 100);

    if (completionPercent) {
        completionPercent.textContent = `${percentage}%`;
    }

    if (completionProgressBar) {
        completionProgressBar.style.width = `${percentage}%`;
    }

    if (completionProgress) {
        completionProgress.setAttribute(
            "aria-valuenow",
            percentage
        );
    }

    if (completionSummary) {
        completionSummary.textContent =
            `${completedTasks} of ${total} tasks completed`;
    }
}

/* 10. ADD NEW TASK */

function addTask(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
const dueDate = taskDueDate.value;
    if (!title) {
        showToast("Please enter a task title.");
        return;
    }

    const newTask = {
    id: generateId(),
    title: title,
    description: description,
    priority: taskPriority.value,
    status: normalizeStatus(taskStatus.value),
    dueDate: dueDate || null,
    createdAt: new Date().toLocaleDateString()
};

    tasks.unshift(newTask);

    saveTasks();
    renderTasks();

    taskForm.reset();

    taskPriority.value = "medium";
    taskStatus.value = "todo";

    closeTaskModal();

    showToast("Task created successfully.");
}


/* 11. MOVE TASKS */

function moveTask(taskId) {
    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task) return;

    if (task.status === "todo") {
        task.status = "progress";
    } else if (task.status === "progress") {
        task.status = "done";
    }

    saveTasks();
    renderTasks();

    showToast("Task status updated.");
}


/* 12. REOPEN COMPLETED TASK */

function reopenTask(taskId) {
    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task) return;

    task.status = "todo";

    saveTasks();
    renderTasks();

    showToast("Task moved back to To Do.");
}


/* DELETE TASKS WITH CONFIRMATION */

function deleteTask(taskId) {
    const task = tasks.find(
        item => String(item.id) === String(taskId)
    );

    if (!task) return;

    const confirmed = confirm(
        `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    tasks = tasks.filter(
        item => String(item.id) !== String(task.id)
    );

    saveTasks();
    renderTasks();

    showToast("Task deleted successfully.");
}
/* 14. TASK BUTTON EVENTS */

document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const taskId = button.dataset.id;

    if (action === "move") {
        moveTask(taskId);
    }

    if (action === "reopen") {
        reopenTask(taskId);
    }

    if (action === "delete") {
        deleteTask(taskId);
    }
});/* SELECT TASK CARD */

document.addEventListener("click", event => {
    const card = event.target.closest(".task-card");

    if (!card) return;

    // Don't select the card when clicking its buttons.
    if (event.target.closest("button")) return;

    card.classList.toggle("is-selected");
});


/* 15. OPEN AND CLOSE MODAL */

function openTaskModal() {
    if (!taskModal) return;

    taskModal.hidden = false;
    taskTitle.focus();
}


function closeTaskModal() {
    if (!taskModal) return;

    taskModal.hidden = true;
}


if (openTaskModalBtn) {
    openTaskModalBtn.addEventListener(
        "click",
        openTaskModal
    );
}

if (calendarAddBtn) {
    calendarAddBtn.addEventListener(
        "click",
        openTaskModal
    );
}

if (closeTaskModalBtn) {
    closeTaskModalBtn.addEventListener(
        "click",
        closeTaskModal
    );
}

if (cancelTaskBtn) {
    cancelTaskBtn.addEventListener(
        "click",
        closeTaskModal
    );
}

if (taskModal) {
    taskModal.addEventListener("click", event => {
        if (event.target === taskModal) {
            closeTaskModal();
        }
    });
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && taskModal && !taskModal.hidden) {
        closeTaskModal();
    }
});


/* 16. TASK FORM EVENT */

if (taskForm) {
    taskForm.addEventListener("submit", addTask);
}


/* 17. LIVE SEARCH */

if (taskSearch) {
    taskSearch.addEventListener("input", renderTasks);
}


/* 18. PRIORITY FILTER */

if (priorityFilter) {
    priorityFilter.addEventListener("change", renderTasks);
}


/* 19. IMPORT SAMPLE TASKS */

async function importTasks() {
    if (!importTasksBtn) return;

    const originalText = importTasksBtn.textContent;

    importTasksBtn.disabled = true;
    importTasksBtn.textContent = "Importing...";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to retrieve sample tasks.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("The server returned invalid data.");
        }

        const importedTasks = data.map((item, index) => ({
            id: `api-${item.id}`,
            title: item.title,
            description: "Imported sample task from JSONPlaceholder.",
            priority: ["medium", "low", "high"][index % 3],
            status: item.completed ? "done" : "todo",
            createdAt: "Imported sample"
        }));

        const existingIds = new Set(
            tasks.map(task => String(task.id))
        );

        const newTasks = importedTasks.filter(
            task => !existingIds.has(String(task.id))
        );

        if (newTasks.length === 0) {
            showToast("These sample tasks are already on your board.");
            return;
        }

        tasks.push(...newTasks);

        saveTasks();
        renderTasks();

        showToast(`${newTasks.length} sample tasks imported successfully.`);

    } catch (error) {
        console.error("Task import failed:", error);

        showToast(
            "Import failed. Please check your internet connection and try again."
        );

    } finally {
        importTasksBtn.disabled = false;
        importTasksBtn.textContent = originalText;
    }
}


if (importTasksBtn) {
    importTasksBtn.addEventListener("click", importTasks);
}


/* 20. EXPORT TASKS */

function exportTasks() {
    if (tasks.length === 0) {
        showToast("There are no tasks to export.");
        return;
    }

    const fileContent = JSON.stringify(tasks, null, 2);

    const file = new Blob(
        [fileContent],
        { type: "application/json" }
    );

    const downloadURL = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = downloadURL;
    link.download = "taskflow-tasks.json";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(downloadURL);

    showToast("Tasks exported successfully.");
}


if (exportTasksBtn) {
    exportTasksBtn.addEventListener("click", exportTasks);
}


/* 21. CLEAR BOARD */

function clearBoard() {
    if (tasks.length === 0) {
        showToast("Your board is already empty.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to clear all tasks? This cannot be undone."
    );

    if (!confirmed) return;

    tasks = [];

    saveTasks();
    renderTasks();

    showToast("Your board has been cleared.");
}


if (clearTasksBtn) {
    clearTasksBtn.addEventListener("click", clearBoard);
}


/* 22. NAVIGATION */

function showView(viewName) {
    const dashboardView = document.querySelector(".dashboard-view");
    const calendarView = document.getElementById("calendarView");
    const settingsView = document.getElementById("settingsView");

    if (dashboardView) {
        dashboardView.hidden =
            viewName !== "dashboard" && viewName !== "tasks";
    }

    if (calendarView) {
        calendarView.hidden = viewName !== "calendar";
    }

    if (settingsView) {
        settingsView.hidden = viewName !== "settings";
    }

    if (breadcrumbCurrent) {
        const names = {
            dashboard: "Dashboard",
            tasks: "My Tasks",
            calendar: "Calendar",
            settings: "Settings"
        };

        breadcrumbCurrent.textContent =
            names[viewName] || "Dashboard";
    }

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.view === viewName
        );
    });

    if (sidebar) {
        sidebar.classList.remove("open");
    }
}


document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        showView(link.dataset.view);
    });
});


/* 23. MOBILE SIDEBAR */

if (mobileMenuBtn && sidebar) {
    mobileMenuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}


/* 24. DISPLAY TODAY'S DATE */

function displayToday() {
    if (!todayLabel) return;

    todayLabel.textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric"
        });
}


/* 25. INITIALIZE WORKSPACE */

function initializeWorkspace() {
    displayToday();

    loadTasks();

    renderTasks();

    showView("dashboard");
}


/* 26. START APPLICATION */

initializeWorkspace();
