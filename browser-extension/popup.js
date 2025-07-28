// popup.js
document.addEventListener('DOMContentLoaded', () => {
  loadStats();
  setupEventListeners();
});

function loadStats() {
  chrome.storage.local.get(null, (data) => {
    const piiEntries = Object.entries(data).filter(([key]) => key.startsWith('pii_'));
    const totalIssues = piiEntries.length;
    
    document.getElementById('total-issues').textContent = totalIssues;
    
    // Get current tab status
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.action.getBadgeText({ tabId: tabs[0].id }, (text) => {
          document.getElementById('current-status').textContent = text ? `${text} Issues` : 'Safe';
        });
      }
    });
  });
}

function setupEventListeners() {
  document.getElementById('open-dashboard').addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'OPEN_DESKTOP_APP' });
    window.close();
  });
  
  document.getElementById('clear-data').addEventListener('click', () => {
    chrome.storage.local.clear(() => {
      loadStats();
      // Clear badge
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.action.setBadgeText({ text: '', tabId: tabs[0].id });
        }
      });
    });
  });
}