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

    const indicatorContainer = document.createElement('div');
    const shadowRoot = indicatorContainer.attachShadow({ mode: 'open' });
    
    const style = document.createElement('style');
    style.textContent = getIndicatorStyles();
    shadowRoot.appendChild(style);

    const indicator = createPiiIndicator(inputField);
    shadowRoot.appendChild(indicator);
    
    document.body.appendChild(indicatorContainer);
    
    const position = () => positionIndicator(indicatorContainer, inputField);
    position();
    
    const observer = new MutationObserver(position);
    observer.observe(inputField, { attributes: true, attributeFilter: ['style', 'class'] });
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);

    state.indicatorsMap.set(inputField, { container: indicatorContainer, observer, position });

    addEventListeners(inputField);
    updateIndicatorStatus(inputField);
}

/**
 * Positions the indicator icon relative to the input field.
 * @param {HTMLElement} indicatorContainer - The container for the indicator icon.
 * @param {HTMLElement} inputField - The input field.
 */
function positionIndicator(indicatorContainer, inputField) {
    if (!inputField.isConnected) {
        const { container, observer, position } = state.indicatorsMap.get(inputField) || {};
        if (container) container.remove();
        if (observer) observer.disconnect();
        window.removeEventListener('resize', position);
        window.removeEventListener('scroll', position, true);
        state.indicatorsMap.delete(inputField);
        return;
    }

    const rect = inputField.getBoundingClientRect();
    indicatorContainer.style.position = 'fixed';
    indicatorContainer.style.top = `${rect.top + (rect.height / 2) - 16}px`;
    indicatorContainer.style.left = `${rect.right - 40}px`;
    indicatorContainer.style.zIndex = '2147483646';
}

/**
 * Updates the visual status of an indicator based on detections.
 * @param {HTMLElement} inputField - The input field associated with the indicator.
 */
function updateIndicatorStatus(inputField, isSafe = false) {
    const indicatorData = state.indicatorsMap.get(inputField);
    if (!indicatorData || !indicatorData.container) return;

    const indicator = indicatorData.container.shadowRoot.querySelector('.pii-indicator');
    if (!indicator) return;

    if (!state.isEnabled) {
        indicator.className = 'pii-indicator pii-indicator-inactive';
        return;
    }

    const response = state.detectionsMap.get(inputField);
    if (response && response.detections && response.detections.length > 0) {
        indicator.className = 'pii-indicator pii-indicator-active';
    } else if (isSafe) {
        indicator.className = 'pii-indicator pii-indicator-safe';
        setTimeout(() => {
            // Revert to inactive only if it's still safe
            if (indicator.className === 'pii-indicator pii-indicator-safe') {
                indicator.className = 'pii-indicator pii-indicator-inactive';
            }
        }, 2000);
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

function getIndicatorStyles() {
    return `
        .pii-indicator {
            position: absolute;
            right: 8px;
            bottom: 8px;
            width: 32px;
            height: 32px;
            cursor: pointer;
            z-index: 9998;
            transition: all 0.2s ease-in-out;
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            background-color: #ffffff;
            padding: 4px;
            box-sizing: border-box;
        }
        .pii-indicator:hover {
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
        .pii-indicator-inactive {
            filter: grayscale(1) opacity(0.5);
            background-color: #ffffff;
            transition: all 0.3s ease-in-out;
        }
        .pii-indicator-active {
            filter: none;
            background-color: #ffebee; /* Light red background */
            animation: pii-pulse 1.5s infinite;
            transition: all 0.3s ease-in-out;
        }
        .pii-indicator-safe {
            filter: none;
            background-color: #e8f5e9; /* Light green background */
            transition: all 0.3s ease-in-out;
        }
        .pii-indicator-acknowledged {
            filter: none;
            background-color: #ffebee; /* Light red background, no animation */
        }
        @keyframes pii-pulse {
            0% { box-shadow: 0 0 0 0 rgba(255, 82, 82, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(255, 82, 82, 0); }
            100% { box-shadow: 0 0 0 0 rgba(255, 82, 82, 0); }
        }
    `;
}

// Defer initialization until the browser is idle to avoid interfering with
// frameworks like React during their hydration phase.
if ('requestIdleCallback' in window) {
    requestIdleCallback(initialize, { timeout: 2000 });
} else {
    // Fallback for older browsers, with an increased delay for safety.
    window.addEventListener('load', () => {
        setTimeout(initialize, 1000);
    });
}
