document.addEventListener('DOMContentLoaded', () => {
    const enabledToggle = document.getElementById('enabled-toggle');
    const statusIndicator = document.getElementById('status-indicator');
    const settingsLink = document.getElementById('settings-link');

    function updateStatus(isEnabled) {
        if (isEnabled) {
            statusIndicator.classList.add('active');
        } else {
            statusIndicator.classList.remove('active');
        }
    }

    // Load saved state
    chrome.storage.sync.get('enabled', (data) => {
        const isEnabled = data.enabled !== false; // Default to true
        enabledToggle.checked = isEnabled;
        updateStatus(isEnabled);
    });

    // Save state and update status when the toggle is changed
    enabledToggle.addEventListener('change', () => {
        const isEnabled = enabledToggle.checked;
        chrome.storage.sync.set({ enabled: isEnabled });
        updateStatus(isEnabled);
    });

    // Handle settings link click
    settingsLink.addEventListener('click', (event) => {
        event.preventDefault();
        // In a real extension, you would open a settings page:
        // chrome.runtime.openOptionsPage();
        // For now, we'll just log to the console.
        console.log('Settings link clicked');
    });
});
