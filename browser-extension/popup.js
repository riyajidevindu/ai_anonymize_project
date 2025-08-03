document.addEventListener('DOMContentLoaded', () => {
    const enabledToggle = document.getElementById('enabled-toggle');

    // Load saved state for the toggle
    chrome.storage.sync.get('enabled', (data) => {
        enabledToggle.checked = data.enabled !== false; // Default to true
    });

    // Save state when the toggle is changed
    enabledToggle.addEventListener('change', () => {
        const isEnabled = enabledToggle.checked;
        chrome.storage.sync.set({ enabled: isEnabled });
    });
});
