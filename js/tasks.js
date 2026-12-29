(function() {
  const taskList = document.getElementById('taskList');
  const taskInput = document.getElementById('taskInput');
  const addTaskBtn = document.getElementById('addTaskBtn');

  const initialTasks = [
    { text: 'Зажечь свечу в храме', completed: false },
    { text: 'Прочитать псалом', completed: false },
    { text: 'Подать милостыню', completed: true },
    { text: 'Очистить мысли', completed: false },
  ];

  let tasks = [];
  try {
    const saved = localStorage.getItem('divine_tasks');
    if (saved) tasks = JSON.parse(saved);
    else tasks = initialTasks.map(t => ({ ...t }));
  } catch (e) {
    tasks = initialTasks.map(t => ({ ...t }));
  }

  function saveTasks() {
    try { localStorage.setItem('divine_tasks', JSON.stringify(tasks)); } catch (e) {}
  }

  function renderTasks() {
    taskList.innerHTML = '';
    if (tasks.length === 0) {
      const emptyItem = document.createElement('li');
      emptyItem.style.cssText = 'color: #5f6873; text-align: center; padding: 1rem; font-style: italic;';
      emptyItem.textContent = 'Нет дел...';
      taskList.appendChild(emptyItem);
      return;
    }

    tasks.forEach((task, index) => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.completed ? ' completed' : '');

            const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-check';
      checkbox.id = `taskCheck${index}`;
      checkbox.name = `taskDone${index}`;
      checkbox.checked = task.completed;
      checkbox.addEventListener('change', (e) => {
        tasks[index].completed = e.target.checked;
                if (e.target.checked && window.Achievements) window.Achievements.unlock('tasks_done');
        saveTasks();
        renderTasks();
      });

      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.text;

      const deleteBtn = document.createElement('button');
      deleteBtn.innerHTML = '✕';
      deleteBtn.style.cssText = `
        background: none; border: none; color: #7a6e5f; font-size: 1rem;
        cursor: pointer; padding: 0 0.2rem; margin-left: auto; transition: 0.1s;
      `;
      deleteBtn.title = 'Удалить';
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      });
      deleteBtn.addEventListener('mouseover', () => deleteBtn.style.color = '#c97e5a');
      deleteBtn.addEventListener('mouseout', () => deleteBtn.style.color = '#7a6e5f');

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(deleteBtn);
      taskList.appendChild(li);
    });
  }

  function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.push({ text, completed: false });
        if (window.Achievements) window.Achievements.unlock('tasks_first');
    taskInput.value = '';
    saveTasks();
    renderTasks();
  }

  addTaskBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addTask(); }
  });

  renderTasks();
})();
