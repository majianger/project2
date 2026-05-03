let isMeritActive = false;
let currentMeritCount = 0;

function getTodayKey() {
  const today = new Date();
  return `stats_${today.getFullYear()}_${today.getMonth() + 1}_${today.getDate()}`;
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
  updateMeritDisplay();
}

function showStatsView() {
  document.getElementById('main-buttons').classList.add('hidden');
  document.getElementById('merit-active').classList.add('hidden');
  document.getElementById('stats-view').classList.remove('hidden');
}

function updateMeritDisplay() {
  document.getElementById('current-merit-count').textContent = currentMeritCount;
}

async function sendMessageToTab(action, data = {}) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id) {
    return chrome.tabs.sendMessage(tab.id, { action, ...data });
  }
}

async function startMerit() {
  isMeritActive = true;
  currentMeritCount = 0;
  await sendMessageToTab('startMerit');
  showMeritActive();
}

async function endMerit() {
  if (currentMeritCount > 0) {
    const stats = await getTodayStats();
    await saveTodayStats(
      stats.merit + currentMeritCount,
      stats.hits + currentMeritCount
    );
  }
  
  isMeritActive = false;
  currentMeritCount = 0;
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

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'meritAdded') {
    currentMeritCount += 1;
    updateMeritDisplay();
  }
});

document.getElementById('btn-merit').addEventListener('click', startMerit);
document.getElementById('btn-coin').addEventListener('click', tossCoin);
document.getElementById('btn-stats').addEventListener('click', showStats);
document.getElementById('btn-end-merit').addEventListener('click', endMerit);
document.getElementById('btn-back').addEventListener('click', showMainButtons);
