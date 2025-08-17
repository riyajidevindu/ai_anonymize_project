// browser-extension/modules/main.js

const state = {
    isEnabled: true,
    detectionsMap: new Map(),
    indicatorsMap: new Map(),
    activeSuggestion: null,
};

/**
 * Initializes the extension.
 */
function initialize() {
    console.log('PII Data Monitor extension loaded.');

    // Load initial state
    chrome.storage.sync.get('enabled', (data) => {
        state.isEnabled = data.enabled !== false;
        updateAllIndicators();
    });

    // Listen for changes to the state
    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'sync' && changes.enabled) {
            state.isEnabled = changes.enabled.newValue;
            if (!state.isEnabled && state.activeSuggestion) {
                state.activeSuggestion.cleanup();
                state.activeSuggestion = null;
            }
            updateAllIndicators();
        }
    });

    injectStyles();
    document.querySelectorAll('textarea, input[type="text"], [contenteditable="true"]').forEach(setupInputListeners);

    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1) { // Element node
                    if (node.matches('textarea, input[type="text"], [contenteditable="true"]')) {
                        setupInputListeners(node);
                    }
                    node.querySelectorAll('textarea, input[type="text"], [contenteditable="true"]').forEach(setupInputListeners);
                }
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

/**
 * Sets up an input field for PII monitoring.
 * @param {HTMLElement} inputField - The input field to set up.
 */
function setupInputListeners(inputField) {
    if (state.indicatorsMap.has(inputField)) return;

    const indicator = createPiiIndicator(inputField);
    const parent = inputField.offsetParent || document.body;
    parent.appendChild(indicator);
    
    positionIndicator(indicator, inputField);
    
    const observer = new MutationObserver(() => positionIndicator(indicator, inputField));
    observer.observe(inputField, { attributes: true, attributeFilter: ['style', 'class'] });

    state.indicatorsMap.set(inputField, indicator);

    addEventListeners(inputField);
    updateIndicatorStatus(inputField);
}

/**
 * Positions the indicator icon relative to the input field.
 * @param {HTMLElement} indicator - The indicator icon.
 * @param {HTMLElement} inputField - The input field.
 */
function positionIndicator(indicator, inputField) {
    const rect = inputField.getBoundingClientRect();
    const parentRect = (inputField.offsetParent || document.body).getBoundingClientRect();
    
    indicator.style.position = 'absolute';
    indicator.style.top = `${rect.top - parentRect.top + (rect.height / 2) - 16}px`;
    indicator.style.left = `${rect.left - parentRect.left + rect.width - 32}px`;
}

/**
 * Updates the visual status of an indicator based on detections.
 * @param {HTMLElement} inputField - The input field associated with the indicator.
 */
function updateIndicatorStatus(inputField) {
    const indicator = state.indicatorsMap.get(inputField);
    if (!indicator) return;

    if (!state.isEnabled) {
        indicator.className = 'pii-indicator pii-indicator-inactive';
        return;
    }

    const detections = state.detectionsMap.get(inputField);
    if (detections && detections.length > 0) {
        indicator.className = 'pii-indicator pii-indicator-active';
    } else {
        indicator.className = 'pii-indicator pii-indicator-inactive';
    }
}

/**
 * Updates all indicators on the page.
 */
function updateAllIndicators() {
    for (const inputField of state.indicatorsMap.keys()) {
        updateIndicatorStatus(inputField);
    }
}

initialize();
