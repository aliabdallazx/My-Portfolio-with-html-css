const API_BASE = (() => {
  const configured = window.PORTFOLIO_API_URL || window.__API_BASE__ || '';
  if (configured) return configured.replace(/\/$/, '');

  const origin = window.location.origin;
  if (window.location.protocol === 'file:' || !origin || origin === 'null') {
    return 'http://localhost:5000/api';
  }

  if (origin !== 'null') {
    const localStaticPorts = [':3000', ':4173', ':5500', ':5501', ':8000', ':8080'];
    const isLocal = /^https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?$/.test(origin);
    if (isLocal && localStaticPorts.some((port) => origin.endsWith(port))) {
      return 'http://localhost:5000/api';
    }
    return `${origin.replace(/\/$/, '')}/api`;
  }
  return 'http://localhost:5000/api';
})();

const state = {
  auth: null,
  projects: [],
  skills: [],
  messages: [],
  notifications: [],
  analytics: { totalVisitors: 0, dailyVisitors: 0, pageViews: 0, mostViewedProjects: [], recentEvents: [], projects: [] },
  messageFilter: 'all',
  socket: null,
  editingProjectId: null,
  editingSkillId: null
};

const els = {
  loginScreen: document.getElementById('loginScreen'),
  dashboardScreen: document.getElementById('dashboardScreen'),
  loginForm: document.getElementById('loginForm'),
  statusText: document.getElementById('statusText'),
  dashboardTitle: document.getElementById('dashboardTitle'),
  dashboardSubtitle: document.getElementById('dashboardSubtitle'),
  connectionStatus: document.getElementById('connectionStatus'),
  activityList: document.getElementById('activityList'),
  projectList: document.getElementById('projectList'),
  skillList: document.getElementById('skillList'),
  messageList: document.getElementById('messageList'),
  messageListSecondary: document.getElementById('messageListSecondary'),
  notificationList: document.getElementById('notificationList'),
  analyticsSummary: document.getElementById('analyticsSummary'),
  engagementFeed: document.getElementById('engagementFeed'),
  analyticsMeta: document.getElementById('analyticsMeta'),
  logoutBtn: document.getElementById('logoutBtn'),
  refreshBtn: document.getElementById('refreshBtn'),
  openPortfolioBtn: document.getElementById('openPortfolioBtn'),
  projectForm: document.getElementById('projectForm'),
  skillForm: document.getElementById('skillForm'),
  cancelProjectEdit: document.getElementById('cancelProjectEdit'),
  cancelSkillEdit: document.getElementById('cancelSkillEdit'),
  messageSearch: document.getElementById('messageSearch'),
  visitorCount: document.getElementById('visitorCount'),
  messageCount: document.getElementById('messageCount'),
  projectCount: document.getElementById('projectCount'),
  notificationCount: document.getElementById('notificationCount'),
  jobSearchForm: document.getElementById('jobSearchForm'),
  jobSearchRoles: document.getElementById('jobSearchRoles'),
  jobSearchLocation: document.getElementById('jobSearchLocation'),
  jobSearchType: document.getElementById('jobSearchType'),
  jobSearchLinks: document.getElementById('jobSearchLinks'),
  jobSearchStatus: document.getElementById('jobSearchStatus'),
  applicationDraftForm: document.getElementById('applicationDraftForm'),
  applicationRole: document.getElementById('applicationRole'),
  applicationCompany: document.getElementById('applicationCompany'),
  applicationRequirements: document.getElementById('applicationRequirements'),
  applicationDraft: document.getElementById('applicationDraft'),
  applicationDraftStatus: document.getElementById('applicationDraftStatus'),
  copyApplicationDraft: document.getElementById('copyApplicationDraft')
};

function setStatus(message, isError = false) {
  if (!els.statusText) return;
  els.statusText.textContent = message;
  els.statusText.style.color = isError ? 'var(--danger)' : 'var(--accent)';
  showToast(message, isError);
}

function showToast(message, isError = false) {
  let toast = document.getElementById('dashboardToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'dashboardToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.color = isError ? 'var(--danger)' : 'var(--accent)';
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function setConnectionStatus(connected, message) {
  if (!els.connectionStatus) return;
  const statusMessage = message || (connected ? 'Live connection active' : 'API connected · realtime paused');
  const apiConnected = connected || statusMessage.startsWith('API connected');
  els.connectionStatus.textContent = statusMessage;
  els.connectionStatus.classList.toggle('online', apiConnected);
  els.connectionStatus.classList.toggle('offline', !apiConnected);
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function request(path, options, token) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: 'include',
      signal: controller.signal
    });
    let result = {};
    try {
      result = await response.json();
    } catch {
      result = {};
    }
    return { response, result };
  } finally {
    clearTimeout(timeout);
  }
}

function clearDashboardSession() {
  localStorage.removeItem('portfolio_admin_token');
  localStorage.removeItem('portfolio_admin_refresh_token');
  localStorage.removeItem('portfolio_admin_name');
  els.jobSearchForm?.reset();
  els.jobSearchLinks?.replaceChildren();
  if (els.jobSearchStatus) els.jobSearchStatus.textContent = '';
  els.applicationDraftForm?.reset();
  if (els.applicationDraft) els.applicationDraft.value = '';
  if (els.applicationDraftStatus) {
    els.applicationDraftStatus.textContent = "Review and edit every draft. Submission must be completed by you on the employer's official site.";
  }
  if (els.copyApplicationDraft) els.copyApplicationDraft.disabled = true;
  state.socket?.disconnect();
  state.socket = null;
  state.auth = null;
  els.dashboardScreen?.classList.add('hidden');
  els.loginScreen?.classList.remove('hidden');
}

async function api(path, options = {}) {
  let token = localStorage.getItem('portfolio_admin_token');
  try {
    let result = await request(path, options, token);
    if (result.response.status === 401 && token && path !== '/auth/login' && path !== '/auth/refresh') {
      const refreshToken = localStorage.getItem('portfolio_admin_refresh_token');
      if (refreshToken) {
        const refreshed = await request('/auth/refresh', {
          method: 'POST',
          body: JSON.stringify({ refreshToken })
        }, null);
        if (refreshed.response.ok && refreshed.result.data?.accessToken) {
          token = refreshed.result.data.accessToken;
          localStorage.setItem('portfolio_admin_token', token);
          result = await request(path, options, token);
        } else {
          clearDashboardSession();
          throw new Error('Your dashboard session expired. Please sign in again.');
        }
      } else {
        clearDashboardSession();
        throw new Error('Your dashboard session expired. Please sign in again.');
      }
    }

    if (!result.response.ok) {
      throw new Error(result.result.message || `Request failed (${result.response.status})`);
    }

    return result.result;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The backend is not responding. Please start the server and try again.');
    }
    if (error instanceof TypeError) {
      throw new Error('Unable to connect to the backend. Start the Node server and try again.');
    }
    throw error;
  }
}

function addActivity(title, description) {
  if (!els.activityList) return;
  const entry = document.createElement('div');
  entry.className = 'item';
  entry.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(description)}</span>`;
  els.activityList.prepend(entry);
  while (els.activityList.children.length > 8) {
    els.activityList.removeChild(els.activityList.lastChild);
  }
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' });
}

function renderTrafficChart(dailyTraffic = []) {
  if (!dailyTraffic.some((day) => day.visitors || day.pageViews)) {
    return '<div class="traffic-chart"><div class="traffic-chart-head"><div><h4>Portfolio traffic</h4><p>Daily visits and page views · last 7 days</p></div></div><div class="traffic-empty">No portfolio traffic has been recorded yet.</div></div>';
  }

  const chartWidth = 720;
  const chartHeight = 240;
  const plotTop = 24;
  const plotHeight = 142;
  const plotBottom = plotTop + plotHeight;
  const maxValue = Math.max(1, ...dailyTraffic.flatMap((day) => [day.visitors, day.pageViews]));
  const axisMax = maxValue <= 4 ? maxValue : Math.ceil(maxValue / 4) * 4;
  const gridIntervals = Math.min(4, axisMax);
  const groupWidth = 86;
  const startX = 54;
  const barWidth = 18;
  const barGap = 6;
  const grid = Array.from({ length: gridIntervals + 1 }, (_, index) => {
    const value = Math.round(axisMax * (gridIntervals - index) / gridIntervals);
    const y = plotTop + index * (plotHeight / gridIntervals);
    return `<g><line class="chart-grid" x1="42" y1="${y}" x2="704" y2="${y}"></line><text class="chart-axis-label" x="34" y="${y + 4}" text-anchor="end">${value}</text></g>`;
  }).join('');
  const bars = dailyTraffic.map((day, index) => {
    const center = startX + index * groupWidth;
    const visitorHeight = day.visitors ? Math.max(2, day.visitors / axisMax * plotHeight) : 0;
    const pageViewHeight = day.pageViews ? Math.max(2, day.pageViews / axisMax * plotHeight) : 0;
    const date = new Date(`${day.date}T00:00:00Z`);
    const weekday = date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
    const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    return `<g>
      <rect class="visitor-bar" x="${center}" y="${plotBottom - visitorHeight}" width="${barWidth}" height="${visitorHeight}" rx="5"><title>${weekday}, ${label}: ${day.visitors} visitors</title></rect>
      <rect class="page-view-bar" x="${center + barWidth + barGap}" y="${plotBottom - pageViewHeight}" width="${barWidth}" height="${pageViewHeight}" rx="5"><title>${weekday}, ${label}: ${day.pageViews} page views</title></rect>
      <text class="chart-day-label" x="${center + barWidth + barGap / 2}" y="194" text-anchor="middle">${label}</text>
    </g>`;
  }).join('');

  return `<div class="traffic-chart">
    <div class="traffic-chart-head">
      <div><h4>Portfolio traffic</h4><p>Daily visits and page views · last 7 days</p></div>
      <div class="traffic-legend"><span><i></i>Visitors</span><span><i class="page-view-key"></i>Page views</span></div>
    </div>
    <div class="traffic-chart-scroll" tabindex="0" aria-label="Seven-day traffic chart. Scroll horizontally to view all dates.">
      <svg viewBox="0 0 ${chartWidth} ${chartHeight}" role="img" aria-label="Portfolio visitors and page views for each of the last seven days">
        ${grid}${bars}
      </svg>
    </div>
  </div>`;
}

function connectRealtime() {
  if (typeof io === 'undefined') {
    setConnectionStatus(false, 'API connected · realtime unavailable');
    return;
  }
  if (state.socket) return;

  const socketOrigin = API_BASE.replace(/\/api\/?$/, '');
  const socket = io(socketOrigin, {
    transports: ['websocket'],
    withCredentials: true
  });
  state.socket = socket;

  socket.on('connect', () => {
    setConnectionStatus(true);
    addActivity('Realtime connected', 'Socket.io is streaming updates.');
  });
  socket.on('disconnect', () => setConnectionStatus(false));
  socket.on('connect_error', () => setConnectionStatus(false));
  socket.on('visitor:new', () => {
    addActivity('New visitor', 'A visitor just interacted with your portfolio.');
    loadAnalytics(true);
  });
  socket.on('message:new', () => {
    addActivity('New message', 'A new portfolio message arrived.');
    loadMessages(true);
  });
  socket.on('project:updated', () => {
    addActivity('Project updated', 'Recent project changes were synced.');
    loadProjects(true);
    notifyPortfolioContentChanged('projects:updated');
  });
  socket.on('skill:updated', () => {
    addActivity('Skill updated', 'A skill listing was updated.');
    loadSkills(true);
    notifyPortfolioContentChanged('skills:updated');
  });
  socket.on('notification:new', () => {
    addActivity('Notification', 'A live notification was received.');
    loadNotifications(true);
  });
}

async function login(e) {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const submitButton = els.loginForm?.querySelector('button[type="submit"]');

  if (!email || !password) {
    setStatus('Please enter both email and password.', true);
    return;
  }

  try {
    if (submitButton) submitButton.disabled = true;
    const result = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (!result.success) {
      throw new Error(result.message || 'Login failed');
    }

    localStorage.setItem('portfolio_admin_token', result.data.accessToken);
    if (result.data.refreshToken) {
      localStorage.setItem('portfolio_admin_refresh_token', result.data.refreshToken);
    }
    localStorage.setItem('portfolio_admin_name', result.data.user.name);
    state.auth = result.data.user;
    els.loginScreen.classList.add('hidden');
    els.dashboardScreen.classList.remove('hidden');
    setStatus('Signed in successfully');
    await loadDashboard();
  } catch (error) {
    const message = error.message || 'Login failed';
    setStatus(message, true);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
}

async function loadProjects(silent = false) {
  try {
    const { data } = await api('/projects');
    state.projects = data || [];
    renderProjects();
    renderStats();
    if (!silent) setStatus('Projects synced');
    return true;
  } catch (error) {
    console.warn('Load projects failed', error);
    return false;
  }
}

async function loadSkills(silent = false) {
  try {
    const { data } = await api('/skills');
    state.skills = data || [];
    renderSkills();
    renderStats();
    if (!silent) setStatus('Skills synced');
    return true;
  } catch (error) {
    console.warn('Load skills failed', error);
    return false;
  }
}

async function loadMessages(silent = false) {
  try {
    const { data } = await api('/messages');
    state.messages = data || [];
    renderMessages();
    renderStats();
    if (!silent) setStatus('Inbox synced');
    return true;
  } catch (error) {
    console.warn('Load messages failed', error);
    return false;
  }
}

async function loadNotifications(silent = false) {
  try {
    const { data } = await api('/notifications');
    state.notifications = data || [];
    renderNotifications();
    renderStats();
    if (!silent) setStatus('Notifications synced');
    return true;
  } catch (error) {
    console.warn('Load notifications failed', error);
    return false;
  }
}

async function loadAnalytics(silent = false) {
  try {
    const [summaryRes, liveRes] = await Promise.all([api('/analytics/summary'), api('/analytics/live')]);
    state.analytics = {
      ...(summaryRes.data || {}),
      ...(liveRes.data || {}),
      recentEvents: liveRes.data?.recentEvents || []
    };
    renderAnalytics();
    renderStats();
    if (!silent) setStatus('Analytics synced');
    return true;
  } catch (error) {
    console.warn('Load analytics failed', error);
    return false;
  }
}

async function loadDashboard(silent = false) {
  try {
    const results = await Promise.all([
      loadProjects(true),
      loadSkills(true),
      loadMessages(true),
      loadNotifications(true),
      loadAnalytics(true)
    ]);
    connectRealtime();
    const complete = results.every(Boolean);
    if (!complete) {
      setConnectionStatus(false, 'Some dashboard data is unavailable');
    } else if (typeof io === 'undefined') {
      setConnectionStatus(false, 'API connected · realtime unavailable');
    } else if (state.socket?.connected) {
      setConnectionStatus(true);
    } else {
      setConnectionStatus(false, 'API connected · realtime starting');
    }
    if (!silent) {
      if (complete) {
        addActivity('Dashboard ready', 'Live portfolio admin dashboard is connected.');
        setStatus('Dashboard synced with the portfolio API');
      } else {
        setStatus('Some dashboard sections could not be loaded. Check the API connection and refresh.', true);
      }
    }
    if (els.dashboardTitle) els.dashboardTitle.textContent = `Welcome back, ${state.auth?.name || 'Admin'}`;
    if (els.dashboardSubtitle) els.dashboardSubtitle.textContent = 'Manage content, messages, analytics, and live engagement from one optimized workspace.';
    if (els.analyticsMeta) {
      els.analyticsMeta.textContent = `Last sync ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
  } catch (error) {
    setStatus(error.message, true);
  }
}

function renderStats() {
  if (els.visitorCount) els.visitorCount.textContent = state.analytics?.totalVisitors || 0;
  if (els.messageCount) els.messageCount.textContent = (state.messages || []).filter((m) => m.status === 'unread').length;
  if (els.projectCount) els.projectCount.textContent = (state.projects || []).filter((p) => p.status === 'active').length;
  if (els.notificationCount) els.notificationCount.textContent = (state.notifications || []).filter((n) => !n.isRead).length;
}

function renderProjects() {
  if (!els.projectList) return;
  els.projectList.innerHTML = '';
  if (!state.projects.length) {
    els.projectList.innerHTML = '<div class="item"><strong>No projects yet</strong><span>Create your first launch-ready project.</span></div>';
    return;
  }
  state.projects.forEach((project) => {
    const card = document.createElement('div');
    card.className = 'item';
    card.innerHTML = `
      <strong>${escapeHtml(project.title)}</strong>
      <span>${escapeHtml(project.description)}</span>
      <div class="meta">
        <span class="pill">${escapeHtml(project.status || 'active')}</span>
        <span class="pill secondary">${escapeHtml((project.technologies || []).join(', ') || 'General')}</span>
      </div>`;
    card.innerHTML += `
      <div class="message-actions">
        <button class="mini-btn" type="button" data-content-action="edit-project" data-id="${escapeHtml(project._id)}">Edit</button>
        <button class="mini-btn danger" type="button" data-content-action="delete-project" data-id="${escapeHtml(project._id)}">Delete</button>
      </div>`;
    els.projectList.appendChild(card);
  });
}

function renderSkills() {
  if (!els.skillList) return;
  els.skillList.innerHTML = '';
  if (!state.skills.length) {
    els.skillList.innerHTML = '<div class="item"><strong>No skills yet</strong><span>Add the skills you want visible on your portfolio.</span></div>';
    return;
  }
  state.skills.forEach((skill) => {
    const card = document.createElement('div');
    card.className = 'item';
    card.innerHTML = `
      <strong>${escapeHtml(skill.name)}</strong>
      <span>${escapeHtml(skill.category)}</span>
      <div class="message-actions">
        <button class="mini-btn" type="button" data-content-action="edit-skill" data-id="${escapeHtml(skill._id)}">Edit</button>
        <button class="mini-btn danger" type="button" data-content-action="delete-skill" data-id="${escapeHtml(skill._id)}">Delete</button>
      </div>`;
    els.skillList.appendChild(card);
  });
}

function renderMessages() {
  if (!els.messageList) return;
  const query = (state.messageFilter || 'all').toLowerCase();
  const filtered = (state.messages || []).filter((message) => {
    if (query === 'all') return true;
    return message.status === query;
  });
  els.messageList.innerHTML = '';
  if (!filtered.length) {
    els.messageList.innerHTML = '<div class="item"><strong>No matching messages</strong><span>New portfolio submissions will appear here.</span></div>';
    return;
  }
  filtered.slice(0, 8).forEach((message) => {
    const card = document.createElement('div');
    card.className = 'item message-card';
    card.innerHTML = `
      <div class="message-head">
        <strong>${escapeHtml(message.name)}</strong>
        <span class="pill ${message.status === 'unread' ? 'accent' : 'secondary'}">${escapeHtml(message.status || 'unread')}</span>
      </div>
      <span>${escapeHtml(message.email)}</span>
      <p>${escapeHtml(message.message)}</p>
      <div class="message-actions">
        <button class="mini-btn" data-action="mark-read" data-id="${message._id}">Mark read</button>
        <button class="mini-btn danger" data-action="delete" data-id="${message._id}">Delete</button>
      </div>`;
    els.messageList.appendChild(card);
  });
}

function renderNotifications() {
  if (!els.notificationList) return;
  els.notificationList.innerHTML = '';
  if (!state.notifications.length) {
    els.notificationList.innerHTML = '<div class="item"><strong>No notifications yet</strong><span>Realtime activity will appear here.</span></div>';
    return;
  }
  state.notifications.slice(0, 6).forEach((notification) => {
    const card = document.createElement('div');
    card.className = 'item';
    card.innerHTML = `<strong>${escapeHtml(notification.title)}</strong><span>${escapeHtml(notification.message)}</span>`;
    els.notificationList.appendChild(card);
  });
}

function renderAnalytics() {
  if (!els.analyticsSummary) return;
  const projects = state.analytics?.mostViewedProjects || [];
  const recentEvents = state.analytics?.recentEvents || [];
  const maxProjectViews = Math.max(1, ...projects.map((item) => item.count || 0));
  if (els.engagementFeed) {
    els.engagementFeed.innerHTML = recentEvents.length ? recentEvents.slice(0, 6).map((event) => `
      <div class="item">
        <strong>${escapeHtml(event.eventType || 'Event')}</strong>
        <span>${escapeHtml(event.page || 'Portfolio')}</span>
        <small>${escapeHtml(formatDate(event.createdAt))}</small>
      </div>`).join('') : '<div class="item"><strong>No recent events</strong><span>Engagement will appear here as visitors interact with your site.</span></div>';
  }
  els.analyticsSummary.innerHTML = `
    <div class="analytics-grid">
      <div class="stat-card compact"><span class="label">Daily Visitors</span><span class="value">${state.analytics?.dailyVisitors || 0}</span></div>
      <div class="stat-card compact"><span class="label">Page Views</span><span class="value">${state.analytics?.pageViews || 0}</span></div>
      <div class="stat-card compact"><span class="label">Portfolio Projects</span><span class="value">${state.analytics?.projects?.length || 0}</span></div>
    </div>
    ${renderTrafficChart(state.analytics?.dailyTraffic || [])}
    <div class="insight-list">
      ${projects.length ? projects.map((item) => `
        <div class="insight-item">
          <div class="insight-top"><strong>${escapeHtml(item.project?.title || 'Project')}</strong><span>${item.count} views</span></div>
          <div class="bar"><span style="width:${Math.min(100, (item.count / maxProjectViews) * 100)}%"></span></div>
        </div>`).join('') : '<div class="item"><strong>No project views yet</strong><span>Visitor engagement data will appear here.</span></div>'}
    </div>
    <div class="insight-list secondary">
      ${recentEvents.length ? recentEvents.slice(0, 4).map((event) => `
        <div class="insight-item">
          <div class="insight-top"><strong>${escapeHtml(event.eventType || 'Event')}</strong><span>${escapeHtml(event.page || 'Portfolio')}</span></div>
          <small>${escapeHtml(formatDate(event.createdAt))}</small>
        </div>`).join('') : '<div class="item"><strong>No recent events</strong><span>Live portfolio interactions will populate this feed.</span></div>'}
    </div>`;
}

async function handleProjectSubmit(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget));
  const projectId = state.editingProjectId;
  try {
    await api(projectId ? `/projects/${projectId}` : '/projects', {
      method: projectId ? 'PUT' : 'POST',
      body: JSON.stringify({
        title: payload.title,
        description: payload.description,
        problem: payload.problem,
        role: payload.role,
        features: payload.features.split(',').map((item) => item.trim()).filter(Boolean),
        technologies: payload.technologies.split(',').map((item) => item.trim()).filter(Boolean),
        githubLink: payload.githubLink,
        liveDemoLink: payload.liveDemoLink,
        images: payload.image ? [payload.image] : [],
        status: payload.status || 'active'
      })
    });
    resetProjectForm();
    addActivity(projectId ? 'Project updated' : 'Project created', 'Portfolio project content was saved.');
    await loadDashboard(true);
    notifyPortfolioContentChanged('projects:updated');
    setStatus(projectId ? 'Project updated and published' : 'Project saved and published');
  } catch (error) {
    setStatus(error.message, true);
  }
}

async function handleSkillSubmit(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget));
  const skillId = state.editingSkillId;
  try {
    await api(skillId ? `/skills/${skillId}` : '/skills', {
      method: skillId ? 'PUT' : 'POST',
      body: JSON.stringify({
        name: payload.name,
        category: payload.category,
        ...(payload.level ? { level: payload.level } : {})
      })
    });
    resetSkillForm();
    event.currentTarget.reset();
    addActivity(skillId ? 'Skill updated' : 'Skill created', 'Portfolio skill content was saved.');
    await loadDashboard(true);
    notifyPortfolioContentChanged('skills:updated');
    setStatus(skillId ? 'Skill updated and published' : 'Skill saved and published');
  } catch (error) {
    setStatus(error.message, true);
  }
}

function resetProjectForm() {
  state.editingProjectId = null;
  els.projectForm?.reset();
  const submit = els.projectForm?.querySelector('button[type="submit"]');
  if (submit) submit.textContent = 'Save Project';
  els.cancelProjectEdit?.classList.add('hidden');
}

function resetSkillForm() {
  state.editingSkillId = null;
  els.skillForm?.reset();
  const submit = els.skillForm?.querySelector('button[type="submit"]');
  if (submit) submit.textContent = 'Save Skill';
  els.cancelSkillEdit?.classList.add('hidden');
}

function editProject(id) {
  const project = state.projects.find((item) => item._id === id);
  if (!project || !els.projectForm) return;
  state.editingProjectId = id;
  const fields = els.projectForm.elements;
  fields.title.value = project.title || '';
  fields.description.value = project.description || '';
  fields.problem.value = project.problem || '';
  fields.role.value = project.role || '';
  fields.features.value = (project.features || []).join(', ');
  fields.technologies.value = (project.technologies || []).join(', ');
  fields.githubLink.value = project.githubLink || '';
  fields.liveDemoLink.value = project.liveDemoLink || '';
  fields.image.value = project.images?.[0] || '';
  fields.status.value = project.status || 'active';
  const submit = els.projectForm.querySelector('button[type="submit"]');
  if (submit) submit.textContent = 'Update Project';
  els.cancelProjectEdit?.classList.remove('hidden');
  els.projectForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function editSkill(id) {
  const skill = state.skills.find((item) => item._id === id);
  if (!skill || !els.skillForm) return;
  state.editingSkillId = id;
  const fields = els.skillForm.elements;
  fields.name.value = skill.name || '';
  fields.category.value = skill.category || 'frontend';
  fields.level.value = skill.level || '';
  const submit = els.skillForm.querySelector('button[type="submit"]');
  if (submit) submit.textContent = 'Update Skill';
  els.cancelSkillEdit?.classList.remove('hidden');
  els.skillForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function handleContentAction(event) {
  const button = event.target.closest('button[data-content-action]');
  if (!button) return;
  const { contentAction, id } = button.dataset;
  if (!id) return;

  if (contentAction === 'edit-project') {
    editProject(id);
    return;
  }
  if (contentAction === 'edit-skill') {
    editSkill(id);
    return;
  }

  const isProject = contentAction === 'delete-project';
  const kind = isProject ? 'project' : 'skill';
  if (!window.confirm(`Delete this ${kind}? This also removes it from the portfolio.`)) return;
  try {
    await api(`/${isProject ? 'projects' : 'skills'}/${id}`, { method: 'DELETE' });
    if (isProject && state.editingProjectId === id) resetProjectForm();
    if (!isProject && state.editingSkillId === id) resetSkillForm();
    addActivity(`${kind[0].toUpperCase()}${kind.slice(1)} deleted`, `The ${kind} was removed from the portfolio.`);
    await loadDashboard(true);
    notifyPortfolioContentChanged(isProject ? 'projects:updated' : 'skills:updated');
    setStatus(`${kind[0].toUpperCase()}${kind.slice(1)} deleted and removed from the portfolio`);
  } catch (error) {
    setStatus(error.message, true);
  }
}

function notifyPortfolioContentChanged(type) {
  try {
    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel('portfolio_dashboard_sync');
      channel.postMessage({ type, source: 'dashboard' });
      channel.close();
    }
    localStorage.setItem('portfolio_dashboard_sync', JSON.stringify({ type, timestamp: Date.now() }));
  } catch (error) {
    console.warn('Portfolio content sync notification failed', error);
  }
}

async function handleMessageAction(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (!id) return;
  try {
    if (action === 'mark-read') {
      await api(`/messages/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'read' }) });
      addActivity('Message updated', 'The selected message was marked as read.');
    } else if (action === 'delete') {
      await api(`/messages/${id}`, { method: 'DELETE' });
      addActivity('Message removed', 'The selected message was removed.');
    }
    await loadMessages(true);
    renderStats();
  } catch (error) {
    setStatus(error.message, true);
  }
}

async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' });
  } catch (error) {
    console.warn(error);
  } finally {
    localStorage.removeItem('portfolio_admin_token');
    localStorage.removeItem('portfolio_admin_refresh_token');
    localStorage.removeItem('portfolio_admin_name');
    state.socket?.disconnect();
    state.socket = null;
    state.auth = null;
    els.dashboardScreen.classList.add('hidden');
    els.loginScreen.classList.remove('hidden');
    setStatus('Signed out');
  }
}

function ensureAuthenticated() {
  const token = localStorage.getItem('portfolio_admin_token');
  if (!token) {
    els.dashboardScreen.classList.add('hidden');
    els.loginScreen.classList.remove('hidden');
  }
}

function bindExternalSync() {
  try {
    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel('portfolio_dashboard_sync');
      channel.onmessage = (event) => {
        if (event.data?.type === 'message:new') {
          loadMessages(true);
          loadNotifications(true);
          loadAnalytics(true);
          addActivity('Portfolio submission', 'A new contact message was received from the portfolio site.');
        } else if (event.data?.type === 'projects:updated' || event.data?.type === 'skills:updated') {
          loadDashboard(true);
        }
      };
      window.addEventListener('beforeunload', () => channel.close());
    }

    window.addEventListener('storage', (event) => {
      if (event.key === 'portfolio_dashboard_sync' && event.newValue) {
        try {
          const payload = JSON.parse(event.newValue);
          if (payload?.type === 'message:new') {
            loadMessages(true);
            loadNotifications(true);
            loadAnalytics(true);
            addActivity('Portfolio submission', 'A new contact message was received from the portfolio site.');
          } else if (payload?.type === 'projects:updated' || payload?.type === 'skills:updated') {
            loadDashboard(true);
          }
        } catch (error) {
          console.warn('Dashboard sync payload invalid', error);
        }
      }
    });
  } catch (error) {
    console.warn('External sync initialization failed', error);
  }
}

function createJobSearchLink(label, description, url) {
  const item = document.createElement('div');
  item.className = 'item';
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = label;
  const detail = document.createElement('p');
  detail.textContent = description;
  item.append(link, detail);
  els.jobSearchLinks.append(item);
}

async function handleJobSearchSubmit(event) {
  event.preventDefault();
  const roles = els.jobSearchRoles.value.trim();
  const location = els.jobSearchLocation.value.trim();
  const employmentType = els.jobSearchType.value;
  if (!roles || !location || !employmentType) {
    els.jobSearchStatus.textContent = 'Enter job titles, a location, and an employment type.';
    return;
  }

  try {
    const { buildJobSearchLinks } = await import('./jobSearch.js');
    const links = buildJobSearchLinks({ roles, location, employmentType });
    els.jobSearchLinks.replaceChildren();
    links.forEach(({ label, description, url }) => createJobSearchLink(label, description, url));
    els.jobSearchStatus.textContent = 'Search links are ready. Your search terms go to a job board only when you open its link; this dashboard does not share your CV or profile.';
  } catch (error) {
    console.error('Job search links could not be prepared:', error);
    els.jobSearchStatus.textContent = error.message || 'Could not prepare job search links. Please review your search details.';
  }
}

async function handleApplicationDraftSubmit(event) {
  event.preventDefault();
  const role = els.applicationRole.value.trim();
  const company = els.applicationCompany.value.trim();
  const requirements = els.applicationRequirements.value.trim().replace(/\s+/g, ' ').slice(0, 360);
  if (!role || !company || !requirements) {
    els.applicationDraftStatus.textContent = 'Add the job title, company, and requirements to prepare a relevant draft.';
    return;
  }

  try {
    const [{ portfolioKnowledge }, { buildApplicationDraft }] = await Promise.all([
      import('../src/data/portfolioKnowledge.js'),
      import('./jobSearch.js')
    ]);
    els.applicationDraft.value = buildApplicationDraft({
      role,
      company,
      requirements,
      profile: portfolioKnowledge.profile,
      skills: state.skills
    });
    els.copyApplicationDraft.disabled = false;
    els.applicationDraftStatus.textContent = 'Draft ready for your review. Nothing was sent or submitted; verify and edit it before applying.';
  } catch (error) {
    console.error('Application draft could not be prepared:', error);
    els.applicationDraftStatus.textContent = "Could not load Ali's portfolio details. Refresh the dashboard and try again.";
  }
}

async function copyApplicationDraft() {
  try {
    await navigator.clipboard.writeText(els.applicationDraft.value);
    els.applicationDraftStatus.textContent = 'Draft copied. Review it before using it in an application.';
  } catch (error) {
    console.warn('Application draft could not be copied:', error);
    els.applicationDraft.focus();
    els.applicationDraft.select();
    els.applicationDraftStatus.textContent = 'Clipboard access is unavailable. The draft is selected so you can copy it manually.';
  }
}

function bindEvents() {
  if (els.loginForm) els.loginForm.addEventListener('submit', login);
  if (els.logoutBtn) els.logoutBtn.addEventListener('click', logout);
  if (els.refreshBtn) els.refreshBtn.addEventListener('click', () => loadDashboard());
  if (els.openPortfolioBtn) els.openPortfolioBtn.addEventListener('click', () => window.open('../index.html', '_blank'));
  if (els.projectForm) els.projectForm.addEventListener('submit', handleProjectSubmit);
  if (els.skillForm) els.skillForm.addEventListener('submit', handleSkillSubmit);
  if (els.cancelProjectEdit) els.cancelProjectEdit.addEventListener('click', resetProjectForm);
  if (els.cancelSkillEdit) els.cancelSkillEdit.addEventListener('click', resetSkillForm);
  if (els.projectList) els.projectList.addEventListener('click', handleContentAction);
  if (els.skillList) els.skillList.addEventListener('click', handleContentAction);
  if (els.messageList) els.messageList.addEventListener('click', handleMessageAction);
  if (els.messageListSecondary) els.messageListSecondary.addEventListener('click', handleMessageAction);
  if (els.messageSearch) {
    els.messageSearch.addEventListener('input', (event) => {
      state.messageFilter = event.target.value || 'all';
      renderMessages();
    });
  }
  if (els.jobSearchForm) els.jobSearchForm.addEventListener('submit', handleJobSearchSubmit);
  if (els.applicationDraftForm) els.applicationDraftForm.addEventListener('submit', handleApplicationDraftSubmit);
  if (els.copyApplicationDraft) els.copyApplicationDraft.addEventListener('click', copyApplicationDraft);

  const navigateToPanel = (panelId) => {
    if (!document.getElementById(panelId)) return;
    document.querySelectorAll('.section-nav button').forEach((button) => {
      button.classList.toggle('active', button.dataset.panel === panelId);
    });
    document.querySelectorAll('.nav a[data-panel]').forEach((link) => {
      const active = link.dataset.panel === panelId;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('.panel-section').forEach((section) => {
      section.classList.toggle('active', section.id === panelId);
    });
  };

  document.querySelectorAll('.section-nav button, .nav a[data-panel]').forEach((control) => {
    control.addEventListener('click', (event) => {
      event.preventDefault();
      navigateToPanel(control.dataset.panel);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'r' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      loadDashboard();
    }
  });

  setInterval(() => {
    if (localStorage.getItem('portfolio_admin_token')) {
      loadDashboard(true);
    }
  }, 30000);
}

ensureAuthenticated();
bindEvents();
bindExternalSync();

if (localStorage.getItem('portfolio_admin_token')) {
  const savedAdminName = localStorage.getItem('portfolio_admin_name');
  if (savedAdminName) state.auth = { name: savedAdminName };
  els.loginScreen.classList.add('hidden');
  els.dashboardScreen.classList.remove('hidden');
  loadDashboard();
}
