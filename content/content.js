let muyuContainer = null;
let coinOverlay = null;
let coinContainer = null;
let sessionMeritCount = 0;

let audioContext = null;

const STORAGE_KEY_SESSION = 'meritSession';
const STORAGE_KEY_ACTIVE = 'isMeritActive';

function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playWoodenFishSound() {
  initAudio();
  if (!audioContext) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  const baseFreq = 180 + Math.random() * 20;
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(baseFreq, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(80, audioContext.currentTime + 0.15);
  
  gainNode.gain.setValueAtTime(0.6, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.3);
  
  const oscillator2 = audioContext.createOscillator();
  const gainNode2 = audioContext.createGain();
  
  oscillator2.connect(gainNode2);
  gainNode2.connect(audioContext.destination);
  
  oscillator2.type = 'triangle';
  oscillator2.frequency.setValueAtTime(baseFreq * 2, audioContext.currentTime);
  oscillator2.frequency.exponentialRampToValueAtTime(40, audioContext.currentTime + 0.05);
  
  gainNode2.gain.setValueAtTime(0.2, audioContext.currentTime);
  gainNode2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
  
  oscillator2.start(audioContext.currentTime);
  oscillator2.stop(audioContext.currentTime + 0.15);
}

function playCoinSound() {
  initAudio();
  if (!audioContext) return;
  
  const frequencies = [1200, 800, 1000];
  const duration = 0.08;
  
  frequencies.forEach((freq, index) => {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + index * 0.05);
    oscillator.frequency.exponentialRampToValueAtTime(freq * 0.5, audioContext.currentTime + index * 0.05 + duration);
    
    gainNode.gain.setValueAtTime(0.4, audioContext.currentTime + index * 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + index * 0.05 + duration);
    
    oscillator.start(audioContext.currentTime + index * 0.05);
    oscillator.stop(audioContext.currentTime + index * 0.05 + duration + 0.05);
  });
}

async function getStorageValue(key) {
  const result = await chrome.storage.local.get(key);
  return result[key];
}

async function setStorageValue(key, value) {
  await chrome.storage.local.set({ [key]: value });
}

function createMuyu() {
  if (muyuContainer) return;
  
  muyuContainer = document.createElement('div');
  muyuContainer.className = 'merit-muyu-container';
  muyuContainer.innerHTML = `
    <div class="merit-count-display">功德：<span class="merit-count">0</span></div>
    <div class="merit-muyu">
      <div class="merit-muyu-inner">🪷</div>
    </div>
  `;
  
  document.body.appendChild(muyuContainer);
  
  const muyu = muyuContainer.querySelector('.merit-muyu');
  muyu.addEventListener('click', handleMuyuClick);
  
  updateMeritDisplay();
}

async function handleMuyuClick(e) {
  e.preventDefault();
  e.stopPropagation();
  
  const muyu = e.currentTarget;
  muyu.classList.add('hitting');
  
  setTimeout(() => {
    muyu.classList.remove('hitting');
  }, 100);
  
  sessionMeritCount += 1;
  showPlusOne(e.clientX, e.clientY);
  updateMeritDisplay();
  playWoodenFishSound();
  
  await setStorageValue(STORAGE_KEY_SESSION, sessionMeritCount);
}

function showPlusOne(x, y) {
  const plusOne = document.createElement('div');
  plusOne.className = 'merit-plus-one';
  plusOne.textContent = '+1';
  plusOne.style.left = (x - 20) + 'px';
  plusOne.style.top = (y - 40) + 'px';
  
  document.body.appendChild(plusOne);
  
  setTimeout(() => {
    plusOne.remove();
  }, 1000);
}

function updateMeritDisplay() {
  if (muyuContainer) {
    const countEl = muyuContainer.querySelector('.merit-count');
    if (countEl) {
      countEl.textContent = sessionMeritCount;
    }
  }
}

function removeMuyu() {
  if (muyuContainer) {
    const muyu = muyuContainer.querySelector('.merit-muyu');
    if (muyu) {
      muyu.removeEventListener('click', handleMuyuClick);
    }
    muyuContainer.remove();
    muyuContainer = null;
  }
}

async function startMerit() {
  sessionMeritCount = 0;
  await setStorageValue(STORAGE_KEY_ACTIVE, true);
  await setStorageValue(STORAGE_KEY_SESSION, 0);
  createMuyu();
}

async function endMerit() {
  sessionMeritCount = 0;
  await setStorageValue(STORAGE_KEY_ACTIVE, false);
  await setStorageValue(STORAGE_KEY_SESSION, 0);
  removeMuyu();
}

function createCoinOverlay() {
  coinOverlay = document.createElement('div');
  coinOverlay.className = 'coin-overlay';
  document.body.appendChild(coinOverlay);
  
  coinContainer = document.createElement('div');
  coinContainer.className = 'coin-container';
  coinContainer.innerHTML = `
    <button class="coin-close-btn" title="关闭">✕</button>
    <div class="coin">🪙</div>
    <div class="coin-result"></div>
  `;
  
  document.body.appendChild(coinContainer);
  
  const closeBtn = coinContainer.querySelector('.coin-close-btn');
  closeBtn.addEventListener('click', () => {
    removeCoin();
  });
  
  coinOverlay.addEventListener('click', () => {
    removeCoin();
  });
}

function removeCoin() {
  if (coinOverlay) {
    coinOverlay.remove();
    coinOverlay = null;
  }
  if (coinContainer) {
    coinContainer.remove();
    coinContainer = null;
  }
}

function tossCoin() {
  if (coinContainer) {
    removeCoin();
  }
  
  createCoinOverlay();
  
  const coin = coinContainer.querySelector('.coin');
  const result = coinContainer.querySelector('.coin-result');
  
  result.textContent = '';
  coin.classList.remove('coin-landed');
  coin.classList.add('spinning');
  
  playCoinSound();
  
  const isHeads = Math.random() < 0.5;
  
  setTimeout(() => {
    coin.classList.remove('spinning');
    coin.classList.add('coin-landed');
    
    coin.textContent = isHeads ? '正' : '反';
    result.textContent = isHeads ? '正面！' : '反面！';
    
    playCoinSound();
  }, 1500);
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startMerit') {
    startMerit();
    sendResponse({ success: true });
  } else if (request.action === 'endMerit') {
    endMerit();
    sendResponse({ success: true });
  } else if (request.action === 'tossCoin') {
    tossCoin();
    sendResponse({ success: true });
  }
  return true;
});

async function init() {
  const isActive = await getStorageValue(STORAGE_KEY_ACTIVE);
  if (isActive) {
    const savedMerit = await getStorageValue(STORAGE_KEY_SESSION);
    sessionMeritCount = savedMerit || 0;
    createMuyu();
  }
}

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    if (changes[STORAGE_KEY_ACTIVE]) {
      const newValue = changes[STORAGE_KEY_ACTIVE].newValue;
      if (newValue) {
        getStorageValue(STORAGE_KEY_SESSION).then(merit => {
          sessionMeritCount = merit || 0;
          createMuyu();
        });
      } else {
        sessionMeritCount = 0;
        removeMuyu();
      }
    }
    if (changes[STORAGE_KEY_SESSION] && muyuContainer) {
      sessionMeritCount = changes[STORAGE_KEY_SESSION].newValue || 0;
      updateMeritDisplay();
    }
  }
});

init();
