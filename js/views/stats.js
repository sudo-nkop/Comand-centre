import { store } from '../store.js';
import { formatDuration, getLastNDays, getDayLabel, startOfDay } from '../utils.js';

let charts = {};

// Chart colours come from the active theme's CSS variables, so charts match
// whichever theme and mode is selected.
function themeColors() {
  const css = getComputedStyle(document.documentElement);
  const v = name => css.getPropertyValue(name).trim();
  return {
    accent: v('--accent'), signal: v('--signal'),
    green: v('--green'), yellow: v('--yellow'), red: v('--red'),
    text: v('--text-secondary'), grid: v('--border'), card: v('--bg-card')
  };
}

function alpha(hex, a) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export function renderStats() {
  const { todos, goals } = store.data;

  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const totalTime = todos.reduce((a, t) => a + (t.totalTime || 0), 0);

  // Streak calculation
  const streak = calcStreak(todos);
  // Goals completion rate
  const goalRate = goals.length ? Math.round((goals.filter(g=>g.progress===100).length / goals.length) * 100) : 0;
  // Today's completions
  const todayTs = startOfDay();
  const todayDone = todos.filter(t => t.completed && t.completedAt >= todayTs).length;

  return `
    <div class="stats-grid" style="margin-bottom:24px">
      <div class="stat-card">
        <div class="stat-label">Total Tasks</div>
        <div class="stat-value">${total}</div>
        <div class="stat-trend">${completed} completed</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Completion Rate</div>
        <div class="stat-value" style="color:var(--green)">${total ? Math.round(completed/total*100) : 0}%</div>
        <div class="stat-trend">${total - completed} remaining</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Time Tracked</div>
        <div class="stat-value" style="color:var(--signal)">${formatDuration(totalTime)}</div>
        <div class="stat-trend">across all tasks</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Current Streak</div>
        <div class="stat-value">${streak}</div>
        <div class="stat-trend">days in a row</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Done Today</div>
        <div class="stat-value" style="color:var(--accent-light)">${todayDone}</div>
        <div class="stat-trend">tasks completed</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Goal Success Rate</div>
        <div class="stat-value" style="color:var(--green)">${goalRate}%</div>
        <div class="stat-trend">${goals.filter(g=>g.progress===100).length}/${goals.length} goals done</div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="chart-card">
        <div class="chart-title">Tasks Completed (Last 7 Days)</div>
        <canvas id="completions-chart" height="200"></canvas>
      </div>
      <div class="chart-card">
        <div class="chart-title">Time Tracked (Last 7 Days)</div>
        <canvas id="time-chart" height="200"></canvas>
      </div>
      <div class="chart-card">
        <div class="chart-title">Tasks by Priority</div>
        <canvas id="priority-chart" height="200"></canvas>
      </div>
      <div class="chart-card">
        <div class="chart-title">Goal Progress Overview</div>
        <canvas id="goals-chart" height="200"></canvas>
      </div>
    </div>
  `;
}

export function mountStats() {
  const { todos, goals } = store.data;

  if (typeof Chart === 'undefined') {
    console.warn('Chart.js not loaded');
    return;
  }

  // Destroy old charts
  Object.values(charts).forEach(c => c.destroy());
  charts = {};

  const c = themeColors();
  Chart.defaults.color = c.text;
  Chart.defaults.font.family = 'Inter';

  const gridColor = c.grid;
  const days = getLastNDays(7);
  const labels = days.map(getDayLabel);

  // ─── Completions chart ───────────────────────────────────────────────────
  const completionsData = days.map(dayStart => {
    const dayEnd = dayStart + 86400000;
    return todos.filter(t => t.completed && t.completedAt >= dayStart && t.completedAt < dayEnd).length;
  });

  charts.completions = new Chart(document.getElementById('completions-chart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Tasks Completed',
        data: completionsData,
        backgroundColor: alpha(c.accent, 0.75),
        borderColor: c.accent,
        borderWidth: 1,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridColor }, ticks: { font: { size: 11 } } },
        y: { grid: { color: gridColor }, ticks: { stepSize: 1 }, beginAtZero: true }
      }
    }
  });

  // ─── Time tracked chart ──────────────────────────────────────────────────
  const timeData = days.map(dayStart => {
    const dayEnd = dayStart + 86400000;
    let ms = 0;
    todos.forEach(t => {
      (t.timerSessions || []).forEach(s => {
        if (s.start >= dayStart && s.start < dayEnd) ms += s.duration || 0;
      });
    });
    return Math.round(ms / 60000); // minutes
  });

  charts.time = new Chart(document.getElementById('time-chart'), {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Minutes',
        data: timeData,
        borderColor: c.signal,
        backgroundColor: alpha(c.signal, 0.12),
        fill: true,
        tension: 0.4,
        pointBackgroundColor: c.signal,
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridColor }, ticks: { font: { size: 11 } } },
        y: { grid: { color: gridColor }, beginAtZero: true, ticks: { callback: v => `${v}m` } }
      }
    }
  });

  // ─── Priority donut chart ────────────────────────────────────────────────
  const priorityCounts = {
    high: todos.filter(t => t.priority === 'high').length,
    medium: todos.filter(t => t.priority === 'medium').length,
    low: todos.filter(t => t.priority === 'low').length
  };

  charts.priority = new Chart(document.getElementById('priority-chart'), {
    type: 'doughnut',
    data: {
      labels: ['High', 'Medium', 'Low'],
      datasets: [{
        data: [priorityCounts.high, priorityCounts.medium, priorityCounts.low],
        backgroundColor: [c.red, c.yellow, c.green],
        borderColor: c.card,
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      cutout: '65%',
      plugins: {
        legend: { position: 'bottom', labels: { padding: 16, font: { size: 12 } } }
      }
    }
  });

  // ─── Goals chart ─────────────────────────────────────────────────────────
  const goalLabels = goals.slice(0, 8).map(g => g.title.length > 16 ? g.title.slice(0, 16) + '…' : g.title);
  const goalProgress = goals.slice(0, 8).map(g => g.progress);

  charts.goals = new Chart(document.getElementById('goals-chart'), {
    type: 'bar',
    data: {
      labels: goalLabels.length ? goalLabels : ['No goals yet'],
      datasets: [{
        label: 'Progress %',
        data: goalProgress.length ? goalProgress : [0],
        backgroundColor: goalProgress.map(p => alpha(p === 100 ? c.green : c.accent, 0.75)),
        borderColor: goalProgress.map(p => p === 100 ? c.green : c.accent),
        borderWidth: 1,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridColor }, max: 100, ticks: { callback: v => `${v}%` } },
        y: { grid: { color: gridColor }, ticks: { font: { size: 11 } } }
      }
    }
  });
}

export function unmountStats() {
  Object.values(charts).forEach(c => c.destroy());
  charts = {};
}

function calcStreak(todos) {
  const today = startOfDay();
  let streak = 0;
  let day = today;
  while (true) {
    const dayEnd = day + 86400000;
    const completedOnDay = todos.some(t => t.completed && t.completedAt >= day && t.completedAt < dayEnd);
    if (!completedOnDay && day < today) break;
    if (!completedOnDay) { day -= 86400000; continue; }
    streak++;
    day -= 86400000;
    if (streak > 365) break;
  }
  return streak;
}
