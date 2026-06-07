const taskNameInput = document.getElementById("taskName");
const difficultySelect = document.getElementById("difficulty");
const addTaskButton = document.getElementById("addTaskButton");
const taskList = document.getElementById("taskList");
const resetProgressButton = document.getElementById("resetProgressButton");
const resetAllButton = document.getElementById("resetAllButton");

const scoreElement = document.getElementById("score");
const clearCountElement = document.getElementById("clearCount");
const gameTimeElement = document.getElementById("gameTime");
const gaugeFill = document.getElementById("gaugeFill");
const remainingScoreElement = document.getElementById("remainingScore");

const STORAGE_KEY = "taskGameTimeAppData";

const POINTS = {
  small: 1,
  medium: 3,
  large: 5
};

const DIFFICULTY_LABELS = {
  small: "小：1点",
  medium: "中：3点",
  large: "大：5点"
};

let tasks = [];
let score = 0;
let clearCount = 0;
let gameMinutes = 0;
let editingTaskId = null;

function loadData() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (!savedData) return;

  const data = JSON.parse(savedData);
  tasks = data.tasks || [];
  score = data.score || 0;
  clearCount = data.clearCount || 0;
  gameMinutes = data.gameMinutes || 0;
}

function saveData() {
  const data = {
    tasks,
    score,
    clearCount,
    gameMinutes
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function formatTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  return `${hours}時間${restMinutes}分`;
}

function updateStatus() {
  scoreElement.textContent = score;
  clearCountElement.textContent = clearCount;
  gameTimeElement.textContent = formatTime(gameMinutes);

  const scoreInGauge = score % 10;
  const gaugePercent = (scoreInGauge / 10) * 100;
  gaugeFill.style.width = `${gaugePercent}%`;

  remainingScoreElement.textContent = scoreInGauge === 0 ? 10 : 10 - scoreInGauge;
}

function renderTasks() {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    taskList.innerHTML = '<p class="empty-message">保存済みタスクがありません。</p>';
    return;
  }

  tasks.forEach((task) => {
    const item = document.createElement("div");
    item.className = "task-item";

    const info = document.createElement("div");
    info.className = "task-info";

    const name = document.createElement("div");
    name.className = "task-name";
    name.textContent = task.name;

    const difficulty = document.createElement("div");
    difficulty.className = "task-difficulty";
    difficulty.textContent = DIFFICULTY_LABELS[task.difficulty];

    info.appendChild(name);
    info.appendChild(difficulty);

    const buttonRow = document.createElement("div");
    buttonRow.className = "button-row";

    const completeButton = document.createElement("button");
    completeButton.className = "complete-button";
    completeButton.textContent = "クリア";
    completeButton.addEventListener("click", () => completeTask(task.id));

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.textContent = "編集";
    editButton.addEventListener("click", () => startEditTask(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "削除";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    buttonRow.appendChild(completeButton);
    buttonRow.appendChild(editButton);
    buttonRow.appendChild(deleteButton);

    item.appendChild(info);
    item.appendChild(buttonRow);

    taskList.appendChild(item);
  });
}

function saveTaskFromForm() {
  const name = taskNameInput.value.trim();
  const difficulty = difficultySelect.value;

  if (name === "") {
    alert("タスク名を入力してください。");
    return;
  }

  if (editingTaskId !== null) {
    tasks = tasks.map((task) => {
      if (task.id === editingTaskId) {
        return {
          ...task,
          name,
          difficulty
        };
      }
      return task;
    });

    editingTaskId = null;
    addTaskButton.textContent = "保存";
  } else {
    tasks.push({
      id: Date.now(),
      name,
      difficulty
    });
  }

  taskNameInput.value = "";
  difficultySelect.value = "small";

  saveData();
  renderTasks();
}

function startEditTask(id) {
  const task = tasks.find((task) => task.id === id);
  if (!task) return;

  editingTaskId = id;
  taskNameInput.value = task.name;
  difficultySelect.value = task.difficulty;
  addTaskButton.textContent = "変更を保存";
  taskNameInput.focus();
}

function completeTask(id) {
  const task = tasks.find((task) => task.id === id);
  if (!task) return;

  const beforeScoreBlock = Math.floor(score / 10);
  score += POINTS[task.difficulty];
  const afterScoreBlock = Math.floor(score / 10);

  const gainedScoreBonusCount = afterScoreBlock - beforeScoreBlock;
  gameMinutes += gainedScoreBonusCount * 60;

  clearCount += 1;

  if (clearCount % 5 === 0) {
    gameMinutes += 30;
  }

  saveData();
  updateStatus();
}

function deleteTask(id) {
  const ok = confirm("このタスクを削除しますか？");
  if (!ok) return;

  tasks = tasks.filter((task) => task.id !== id);

  if (editingTaskId === id) {
    editingTaskId = null;
    taskNameInput.value = "";
    difficultySelect.value = "small";
    addTaskButton.textContent = "保存";
  }

  saveData();
  renderTasks();
}

function resetProgress() {
  const ok = confirm("点数・クリア数・ゲーム時間だけリセットしますか？\n保存済みタスクは残ります。");
  if (!ok) return;

  score = 0;
  clearCount = 0;
  gameMinutes = 0;

  saveData();
  updateStatus();
}

function resetAll() {
  const ok = confirm("保存済みタスクも含めて、すべてのデータをリセットしますか？");
  if (!ok) return;

  tasks = [];
  score = 0;
  clearCount = 0;
  gameMinutes = 0;
  editingTaskId = null;

  localStorage.removeItem(STORAGE_KEY);

  taskNameInput.value = "";
  difficultySelect.value = "small";
  addTaskButton.textContent = "保存";

  updateStatus();
  renderTasks();
}

addTaskButton.addEventListener("click", saveTaskFromForm);
resetProgressButton.addEventListener("click", resetProgress);
resetAllButton.addEventListener("click", resetAll);

taskNameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    saveTaskFromForm();
  }
});

loadData();
updateStatus();
renderTasks();
