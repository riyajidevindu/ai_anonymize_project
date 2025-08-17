// browser-extension/background.js

// Use a try-catch block to gracefully handle cases where the onInstalled event is not available,
// for example, during development with frequent reloads.
try {
    chrome.runtime.onInstalled.addListener(() => {
        chrome.storage.sync.set({ enabled: true });
    });
} catch (e) {
    console.error(`Failed to add onInstalled listener: ${e}`);
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'analyze-text') {
        analyzeText(request.text)
            .then(sendResponse)
            .catch(error => {
                console.error('Error in background script:', error);
                sendResponse({ error: error.message });
            });
        return true; // Indicates that the response is sent asynchronously
    }
});

async function analyzeText(text) {
    const url = 'http://localhost:8080/analyze';
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('[Background] Received data from backend:', data);
        return data;
    } catch (error) {
        console.error('Failed to fetch from backend:', error);
        throw error;
    }
}
