// browser-extension/modules/main.js

const state = {
    isEnabled: true,
    detectionsMap: new Map(),
};

/**
 * Initializes the extension.
 */
function initialize() {
    console.log('PII Data Monitor extension loaded.');

    // Load initial state
    chrome.storage.sync.get('enabled', (data) => {
        state.isEnabled = data.enabled !== false;
    });

    // Listen for changes to the state
    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'sync' && changes.enabled) {
            state.isEnabled = changes.enabled.newValue;
            if (!state.isEnabled && activeSuggestion) {
                activeSuggestion.cleanup();
                activeSuggestion = null;
            }
        }
    });

    injectStyles();
    document.querySelectorAll('textarea, input[type="text"], [contenteditable="true"]').forEach(addIndicator);

    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1) {
                    if (node.matches('textarea, input[type="text"], [contenteditable="true"]')) {
                        addIndicator(node);
                    }
                    node.querySelectorAll('textarea, input[type="text"], [contenteditable="true"]').forEach(addIndicator);
                }
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

initialize();
