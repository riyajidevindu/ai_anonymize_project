// background.js - Fixed version
let isConnectedToDesktop = false;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received:', message.type);

  switch (message.type) {
    case 'ANALYZE_TEXT':
      sendToTauriApp(message.text).then(sendResponse);
      return true; // Keep the message channel open for the asynchronous response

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

function handlePIIDetection(detections, tab) {
    // Store the latest detections for the popup
    chrome.storage.local.set({ 'latestDetections': detections });

    // Update badge
    if (detections && detections.length > 0) {
        chrome.action.setBadgeText({
            text: detections.length.toString(),
            tabId: tab?.id
        });
        chrome.action.setBadgeBackgroundColor({
            color: '#FF5722' // Red for high severity
        });
    } else {
        chrome.action.setBadgeText({ text: '', tabId: tab?.id });
    }
}

async function sendToTauriApp(text) {
    try {
        const response = await fetch('http://127.0.0.1:8080/pii-detection', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text })
        });

        if (response.ok) {
            isConnectedToDesktop = true;
            const data = await response.json();
            // When PII is detected, store it and update the badge
            handlePIIDetection(data.piiDetections, null);
            return data;
        } else {
            isConnectedToDesktop = false;
            handlePIIDetection([], null); // Clear badge on error
            return { piiDetections: [] };
        }
    } catch (error) {
        isConnectedToDesktop = false;
        handlePIIDetection([], null); // Clear badge on error
        return { piiDetections: [] };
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
