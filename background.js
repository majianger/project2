chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'meritAdded') {
    chrome.runtime.sendMessage({ action: 'meritAdded' }).catch(() => {});
    sendResponse({ success: true });
  }
  
  return true;
});
