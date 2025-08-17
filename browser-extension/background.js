// browser-extension/background.js

chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.sync.set({ enabled: true });
});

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
    const url = 'http://127.0.0.1:8080/analyze';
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
        return data;
    } catch (error) {
        console.error('Failed to fetch from backend:', error);
        throw error;
    }
}
