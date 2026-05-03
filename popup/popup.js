const STORAGE_KEY_SESSION = 'meritSession';
const STORAGE_KEY_ACTIVE = 'isMeritActive';

function getTodayKey() {
  const today = new Date();
  return `stats_${today.getFullYear()}_${today.getMonth() + 1}_${today.getDate()}`;
}

async function getStorageValue(key) {
  const result = await chrome.storage.local.get(key);
  return result[key];
}

async function setStorageValue(key, value) {
  await chrome.storage.local.set({ [key]: value });
}

async function getTodayStats() {
  const key = getTodayKey();
  const result = await chrome.storage.local.get(key);
  return result[key] || { merit: 0, hits: 0 };
}

async function saveTodayStats(merit, hits) {
  const key = getTodayKey();
  await chrome.storage.local.set({
    [key]: { merit, hits }
  });
}

function showMainButtons() {
  document.getElementById('main-buttons').classList.remove('hidden');
  document.getElementById('merit-active').classList.add('hidden');
  document.getElementById('stats-view').classList.add('hidden');
}

function showMeritActive() {
  document.getElementById('main-buttons').classList.add('hidden');
  document.getElementById('merit-active').classList.remove('hidden');
  document.getElementById('stats-view').classList.add('hidden');
}

function showStatsView() {
  document.getElementById('main-buttons').classList.add('hidden');
  document.getElementById('merit-active').classList.add('hidden');
  document.getElementById('stats-view').classList.remove('hidden');
}

function updateMeritDisplay(count) {
  document.getElementById('current-merit-count').textContent = count;
}

async function sendMessageToTab(action, data = {}) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id) {
    return chrome.tabs.sendMessage(tab.id, { action, ...data });
  }
}

async function startMerit() {
  await setStorageValue(STORAGE_KEY_ACTIVE, true);
  await setStorageValue(STORAGE_KEY_SESSION, 0);
  await sendMessageToTab('startMerit');
  showMeritActive();
  updateMeritDisplay(0);
}

async function endMerit() {
  const sessionMerit = await getStorageValue(STORAGE_KEY_SESSION) || 0;
  
  if (sessionMerit > 0) {
    const stats = await getTodayStats();
    await saveTodayStats(
      stats.merit + sessionMerit,
      stats.hits + sessionMerit
    );
  }
  
  await setStorageValue(STORAGE_KEY_ACTIVE, false);
  await setStorageValue(STORAGE_KEY_SESSION, 0);
  await sendMessageToTab('endMerit');
  showMainButtons();
}

async function tossCoin() {
  await sendMessageToTab('tossCoin');
  window.close();
}

async function showStats() {
  const stats = await getTodayStats();
  document.getElementById('today-merit').textContent = stats.merit;
  document.getElementById('today-hits').textContent = stats.hits;
  showStatsView();
}

async function init() {
  const isActive = await getStorageValue(STORAGE_KEY_ACTIVE);
  const sessionMerit = await getStorageValue(STORAGE_KEY_SESSION) || 0;
  
  if (isActive) {
    showMeritActive();
    updateMeritDisplay(sessionMerit);
  } else {
    showMainButtons();
  }
}

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    if (changes[STORAGE_KEY_ACTIVE]) {
      const newValue = changes[STORAGE_KEY_ACTIVE].newValue;
      if (newValue) {
        showMeritActive();
      } else {
        showMainButtons();
      }
    }
    if (changes[STORAGE_KEY_SESSION]) {
      const newValue = changes[STORAGE_KEY_SESSION].newValue || 0;
      updateMeritDisplay(newValue);
    }
  }
});

document.getElementById('btn-merit').addEventListener('click', startMerit);
document.getElementById('btn-coin').addEventListener('click', tossCoin);
document.getElementById('btn-stats').addEventListener('click', showStats);
document.getElementById('btn-end-merit').addEventListener('click', endMerit);
document.getElementById('btn-back').addEventListener('click', showMainButtons);

document.addEventListener('DOMContentLoaded', init);
