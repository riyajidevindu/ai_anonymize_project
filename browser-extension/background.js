// background.js - Fixed version
let isConnectedToDesktop = false;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received:', message.type);

  switch (message.type) {
    case 'PII_DETECTED':
      console.log('🚨 PII detected in browser:', message.data);
      handlePIIDetection(message.data, sender.tab);
      sendToTauriApp(message.data);
      break;

    case 'OPEN_DESKTOP_APP':
      console.log('📱 Opening desktop app...');
      openDesktopApp();
      break;

    case 'CHECK_CONNECTION':
      sendResponse({ connected: isConnectedToDesktop });
      break;
  }
});

function handlePIIDetection(data, tab) {
  // Store the detection
  chrome.storage.local.set({
    [`pii_${Date.now()}`]: {
      ...data,
      tabId: tab?.id,
      tabUrl: tab?.url,
      timestamp: new Date().toISOString()
    }
  });

  // Update badge
  chrome.action.setBadgeText({ 
    text: data.count?.toString() || '!',
    tabId: tab?.id 
  });
  chrome.action.setBadgeBackgroundColor({ 
    color: data.severity === 'high' ? '#FF5722' : '#FF9800' 
  });
}

async function sendToTauriApp(data) {
  try {
    const response = await fetch('http://localhost:8080/pii-detection', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      console.log('✅ Successfully sent to Tauri app');
      isConnectedToDesktop = true;
    }
  } catch (error) {
    console.log('❌ Could not connect to Tauri app:', error.message);
    isConnectedToDesktop = false;
  }
}

function openDesktopApp() {
  // Use chrome.tabs instead of window.open in service worker
  chrome.tabs.create({
    url: 'chrome://extensions/?id=' + chrome.runtime.id
  });
}

// Set up extension
chrome.action.setBadgeText({ text: '' });
chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' });

// Clear badge when navigating to new page
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    chrome.action.setBadgeText({ text: '', tabId: tabId });
  }
});