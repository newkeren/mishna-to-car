// Mishna → Car app logic

// Load existing entries and settings from localStorage
let entries = [];
try {
  const stored = localStorage.getItem('entries');
  if (stored) entries = JSON.parse(stored);
} catch (e) {
  entries = [];
}

let settings = {};
try {
  const storedSet = localStorage.getItem('settings');
  if (storedSet) settings = JSON.parse(storedSet);
} catch (e) {
  settings = {};
}

// Utility functions to save
function saveEntries() {
  localStorage.setItem('entries', JSON.stringify(entries));
}

function saveSettings() {
  localStorage.setItem('settings', JSON.stringify(settings));
}

// DOM references for navigation and sections
const tabs = {
  'home-tab': 'home-section',
  'log-tab': 'log-section',
  'summaries-tab': 'summaries-section',
  'plan-tab': 'plan-section',
  'settings-tab': 'settings-section'
};

function showSection(tabId) {
  // deactivate all tabs and hide sections
  Object.keys(tabs).forEach(id => {
    document.getElementById(id).classList.remove('active');
    document.getElementById(tabs[id]).classList.remove('active');
  });
  // activate selected
  document.getElementById(tabId).classList.add('active');
  document.getElementById(tabs[tabId]).classList.add('active');
  // special actions on section show
  if (tabId === 'summaries-tab') updateSummaries();
  if (tabId === 'home-tab') updateProgress();
  if (tabId === 'settings-tab') loadSettingsIntoFields();
}

Object.keys(tabs).forEach(tabId => {
  const btn = document.getElementById(tabId);
  btn.addEventListener('click', () => showSection(tabId));
});

// Update progress bars and car opacity
function updateProgress() {
  const halfCount = 260;
  const fullCount = 520;
  const count = entries.length;
  const halfPct = Math.min(100, (count / halfCount) * 100);
  const fullPct = Math.min(100, (count / fullCount) * 100);
  document.getElementById('half-progress').style.width = halfPct + '%';
  document.getElementById('full-progress').style.width = fullPct + '%';
  // update car opacity: start at 0.2, full at 1
  const opacity = 0.2 + 0.8 * (count / fullCount);
  document.getElementById('car-image').style.opacity = opacity;
}

// Update summaries list
function updateSummaries() {
  const list = document.getElementById('summaries-list');
  list.innerHTML = '';
  // show most recent first
  const items = entries.slice().reverse();
  if (items.length === 0) {
    list.innerHTML = '<p>No entries yet. Start logging your learning!</p>';
    return;
  }
  items.forEach(entry => {
    const div = document.createElement('div');
    div.className = 'summary-item';
    const title = document.createElement('div');
    title.className = 'summary-title';
    title.textContent = `${entry.seder} - ${entry.masechet} Perek ${entry.perek}`;
    const date = new Date(entry.date).toLocaleString();
    const dateDiv = document.createElement('div');
    dateDiv.style.fontSize = '0.8rem';
    dateDiv.style.color = '#666';
    dateDiv.textContent = date;
    const summary = document.createElement('div');
    summary.textContent = entry.summary;
    div.appendChild(title);
    div.appendChild(dateDiv);
    div.appendChild(summary);
    list.appendChild(div);
  });
}

// Handle save entry
document.getElementById('save-entry').addEventListener('click', () => {
  const seder = document.getElementById('seder-input').value;
  const masechet = document.getElementById('masechet-input').value.trim();
  const perekStr = document.getElementById('perek-input').value;
  const perek = parseInt(perekStr, 10);
  const summary = document.getElementById('summary-input').value.trim();
  if (!seder || !masechet || !perek || !summary) {
    alert('Please fill in all fields.');
    return;
  }
  entries.push({
    seder,
    masechet,
    perek,
    summary,
    date: new Date().toISOString()
  });
  saveEntries();
  // reset form
  document.getElementById('masechet-input').value = '';
  document.getElementById('perek-input').value = '';
  document.getElementById('summary-input').value = '';
  // update views
  updateProgress();
  updateSummaries();
  alert('Entry saved!');
});

// Handle plan calculation
document.getElementById('calculate-plan').addEventListener('click', () => {
  const dailyStr = document.getElementById('daily-input').value;
  const targetDateStr = document.getElementById('target-date-input').value;
  const resultDiv = document.getElementById('plan-result');
  resultDiv.innerHTML = '';
  const remainingHalf = Math.max(0, 260 - entries.length);
  const remainingFull = Math.max(0, 520 - entries.length);
  const today = new Date();
  if (dailyStr) {
    const daily = parseInt(dailyStr, 10);
    if (daily <= 0 || isNaN(daily)) {
      resultDiv.textContent = 'Please enter a positive daily goal.';
      return;
    }
    const daysToHalf = Math.ceil(remainingHalf / daily);
    const halfDate = new Date(today.getTime() + daysToHalf * 24 * 60 * 60 * 1000);
    const daysToFull = Math.ceil(remainingFull / daily);
    const fullDate = new Date(today.getTime() + daysToFull * 24 * 60 * 60 * 1000);
    resultDiv.innerHTML = `<p>At ${daily} perakim/day you will reach half in <strong>${daysToHalf}</strong> day(s) on <strong>${halfDate.toLocaleDateString()}</strong> and finish all in <strong>${daysToFull}</strong> day(s) on <strong>${fullDate.toLocaleDateString()}</strong>.</p>`;
    return;
  }
  if (targetDateStr) {
    const targetDate = new Date(targetDateStr);
    const diffMs = targetDate - today;
    if (diffMs <= 0) {
      resultDiv.textContent = 'Please choose a future target date.';
      return;
    }
    const daysLeft = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
    const dailyNeeded = remainingHalf / daysLeft;
    resultDiv.innerHTML = `<p>To reach half by <strong>${targetDate.toLocaleDateString()}</strong> you must learn <strong>${dailyNeeded.toFixed(2)}</strong> perakim per day.</p>`;
    return;
  }
  resultDiv.textContent = 'Please enter either a daily goal or a target date.';
});

// SETTINGS
function loadSettingsIntoFields() {
  // populate fields from settings object
  document.getElementById('emailjs-public-key').value = settings.emailPublicKey || '';
  document.getElementById('emailjs-service-id').value = settings.emailServiceId || '';
  document.getElementById('emailjs-template-id').value = settings.emailTemplateId || '';
  document.getElementById('parent-emails').value = settings.parentEmails || '';
  const weeklyEnabled = settings.weekly && settings.weekly.enabled === 'yes' ? 'yes' : 'no';
  document.getElementById('weekly-report-enabled').value = weeklyEnabled;
  if (weeklyEnabled === 'yes') {
    document.getElementById('weekly-settings').style.display = 'block';
    document.getElementById('weekly-day').value = settings.weekly.day != null ? settings.weekly.day : 0;
    document.getElementById('weekly-time').value = settings.weekly.time || '19:00';
  } else {
    document.getElementById('weekly-settings').style.display = 'none';
  }
  document.getElementById('reminder-time').value = settings.reminderTime || '';
}

function updateSettingsFromFields() {
  settings.emailPublicKey = document.getElementById('emailjs-public-key').value.trim();
  settings.emailServiceId = document.getElementById('emailjs-service-id').value.trim();
  settings.emailTemplateId = document.getElementById('emailjs-template-id').value.trim();
  settings.parentEmails = document.getElementById('parent-emails').value.trim();
  const weeklyEnabled = document.getElementById('weekly-report-enabled').value;
  if (!settings.weekly) settings.weekly = {};
  settings.weekly.enabled = weeklyEnabled;
  if (weeklyEnabled === 'yes') {
    settings.weekly.day = parseInt(document.getElementById('weekly-day').value, 10);
    settings.weekly.time = document.getElementById('weekly-time').value;
  }
  settings.reminderTime = document.getElementById('reminder-time').value;
  saveSettings();
}

// Toggle weekly settings visibility
document.getElementById('weekly-report-enabled').addEventListener('change', () => {
  const val = document.getElementById('weekly-report-enabled').value;
  if (val === 'yes') {
    document.getElementById('weekly-settings').style.display = 'block';
  } else {
    document.getElementById('weekly-settings').style.display = 'none';
  }
});

// Send parent report manually
document.getElementById('send-report').addEventListener('click', async () => {
  updateSettingsFromFields();
  await sendParentReport(true);
});

// Reminder buttons
document.getElementById('enable-reminder').addEventListener('click', () => {
  updateSettingsFromFields();
  enableReminder();
});
document.getElementById('disable-reminder').addEventListener('click', () => {
  disableReminder();
});

// EmailJS send function
async function sendParentReport(manual) {
  // Ensure settings are present
  const pub = settings.emailPublicKey;
  const svc = settings.emailServiceId;
  const tmpl = settings.emailTemplateId;
  const parents = settings.parentEmails;
  if (!pub || !svc || !tmpl || !parents) {
    alert('Please fill out all EmailJS and parent email fields.');
    return;
  }
  // Compute stats
  const halfPct = Math.min(100, (entries.length / 260) * 100).toFixed(1);
  const fullPct = Math.min(100, (entries.length / 520) * 100).toFixed(1);
  // Simple streak: number of consecutive days with entries up to today
  let streak = 0;
  const today = new Date();
  const datesSet = new Set(entries.map(e => new Date(e.date).toDateString()));
  for (let i = 0; i < 365; i++) {
    const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    if (datesSet.has(d.toDateString())) {
      streak++;
    } else {
      break;
    }
  }
  // Perakim count in last week
  let perakimWeek = 0;
  const weekAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
  entries.forEach(e => {
    const ed = new Date(e.date);
    if (ed >= weekAgo) perakimWeek++;
  });
  // Sample summaries: last 3 summaries
  const lastSummaries = entries.slice(-3).map(e => `${e.seder} ${e.masechet} ${e.perek}: ${e.summary}`);
  const sampleSummaries = lastSummaries.join('\n');
  const payload = {
    service_id: svc,
    template_id: tmpl,
    user_id: pub,
    template_params: {
      half_pct: halfPct,
      full_pct: fullPct,
      streak: streak,
      perakim_total: entries.length,
      perakim_week: perakimWeek,
      sample_summaries: sampleSummaries,
      to_email: parents,
      sent_at: new Date().toLocaleString()
    }
  };
  try {
    const resp = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (resp.ok) {
      alert('Report sent successfully!');
    } else {
      const text = await resp.text();
      alert('Failed to send report: ' + text);
    }
  } catch (err) {
    alert('Error sending report: ' + err.message);
  }
  // Update last sent if weekly
  if (!settings.weekly) settings.weekly = {};
  settings.weekly.lastSent = new Date().toISOString();
  saveSettings();
}

// Reminder scheduling
let reminderInterval = null;
function enableReminder() {
  if (!('Notification' in window)) {
    alert('This browser does not support notifications.');
    return;
  }
  Notification.requestPermission().then(permission => {
    if (permission !== 'granted') {
      alert('Notifications permission denied.');
      return;
    }
    // Schedule notifications
    scheduleReminder();
    alert('Reminder enabled!');
  });
}
function disableReminder() {
  if (reminderInterval) {
    clearInterval(reminderInterval);
    reminderInterval = null;
  }
  if (settings) {
    settings.reminderTime = '';
    saveSettings();
  }
  alert('Reminder disabled.');
}
function scheduleReminder() {
  if (reminderInterval) clearInterval(reminderInterval);
  const time = settings.reminderTime;
  if (!time) return;
  reminderInterval = setInterval(() => {
    const now = new Date();
    const [h, m] = time.split(':');
    if (now.getHours() === parseInt(h, 10) && now.getMinutes() === parseInt(m, 10)) {
      if (Notification.permission === 'granted') {
        new Notification('Time to study Mishna!', { body: 'Open the Mishna → Car app and keep learning!' });
      }
    }
  }, 60000);
}

// Weekly report scheduling
let weeklyInterval = null;
function scheduleWeeklyReport() {
  if (weeklyInterval) clearInterval(weeklyInterval);
  if (!(settings.weekly && settings.weekly.enabled === 'yes')) return;
  weeklyInterval = setInterval(() => {
    const now = new Date();
    const day = settings.weekly.day;
    const time = settings.weekly.time;
    if (!time) return;
    const [h, m] = time.split(':');
    if (now.getDay() === day && now.getHours() === parseInt(h, 10) && now.getMinutes() === parseInt(m, 10)) {
      const last = settings.weekly.lastSent ? new Date(settings.weekly.lastSent) : null;
      if (!last || (now - last) > 23 * 60 * 60 * 1000) {
        sendParentReport(false);
        settings.weekly.lastSent = now.toISOString();
        saveSettings();
      }
    }
  }, 60000);
}

// Initialize app
function init() {
  updateProgress();
  updateSummaries();
  loadSettingsIntoFields();
  // schedule reminders and weekly reports
  scheduleReminder();
  scheduleWeeklyReport();
}

// Run init on DOM ready
document.addEventListener('DOMContentLoaded', init);