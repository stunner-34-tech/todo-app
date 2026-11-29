(() => {
  const STORAGE_KEY = 'daymark-tasks-v1';
  const form = document.querySelector('#task-form');
  const input = document.querySelector('#task-input');
  const list = document.querySelector('#task-list');
  const empty = document.querySelector('#empty-state');
  const allCount = document.querySelector('#all-count');
  const remainingCount = document.querySelector('#remaining-count');
  const progressNumber = document.querySelector('#progress-number');
  const todayLabel = document.querySelector('#today-label');
  const filterButtons = [...document.querySelectorAll('.filter')];
  let tasks = loadTasks();
  let filter = 'all';

  todayLabel.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());

  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved.filter(task => task && typeof task.text === 'string' && typeof task.done === 'boolean') : [];
    } catch { return []; }
  }

  function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }

  function render() {
    const visibleTasks = tasks.filter(task => filter === 'all' || (filter === 'active' ? !task.done : task.done));
    list.replaceChildren();
    empty.hidden = visibleTasks.length > 0;
    empty.querySelector('strong').textContent = tasks.length === 0 ? 'A little space to start' : 'Nothing here right now';
    empty.querySelector('span:last-child').textContent = tasks.length === 0 ? 'Add a task above and take it one step at a time.' : 'Try another filter to see your tasks.';

    visibleTasks.forEach(task => {
      const item = document.createElement('li');
      item.className = `task-row${task.done ? ' done' : ''}`;
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox'; checkbox.className = 'task-check'; checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', `${task.done ? 'Mark as active' : 'Complete'}: ${task.text}`);
      checkbox.addEventListener('change', () => { task.done = checkbox.checked; saveTasks(); render(); });
      const text = document.createElement('span'); text.className = 'task-text'; text.textContent = task.text;
      const time = document.createElement('span'); time.className = 'task-time'; time.textContent = task.done ? 'Done' : 'Today';
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'delete-task'; remove.textContent = '×';
      remove.setAttribute('aria-label', `Delete task: ${task.text}`);
      remove.addEventListener('click', () => { tasks = tasks.filter(entry => entry.id !== task.id); saveTasks(); render(); });
      item.append(checkbox, text, time, remove); list.append(item);
    });

    const completed = tasks.filter(task => task.done).length;
    const remaining = tasks.length - completed;
    allCount.textContent = String(tasks.length);
    remainingCount.textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'} left`;
    progressNumber.textContent = `${tasks.length ? Math.round(completed / tasks.length * 100) : 0}%`;
    filterButtons.forEach(button => {
      const selected = button.dataset.filter === filter;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    tasks.unshift({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, text, done: false });
    saveTasks(); input.value = ''; filter = 'all'; render(); input.focus();
  });

  filterButtons.forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; render(); }));
  document.querySelector('#clear-completed').addEventListener('click', () => {
    tasks = tasks.filter(task => !task.done); saveTasks(); render();
  });

  render();
})();
