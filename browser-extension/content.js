// content.js

// --- Global State ---
let isEnabled = true;
let activeSuggestion = null; // The currently open suggestion box { cleanup: () => {} }
const detectionsMap = new Map(); // Stores detections per input field

// --- UI Creation & Management ---

/**
 * Creates the small indicator icon next to an input field.
 */
function createPiiIndicator(inputField) {
    const indicator = document.createElement('img');
    indicator.src = chrome.runtime.getURL('icons/logo.png');
    indicator.className = 'pii-indicator';
    indicator.style.cssText = `
        position: absolute;
        right: 5px;
        bottom: 5px;
        width: 20px;
        height: 20px;
        cursor: pointer;
        z-index: 9998;
        filter: grayscale(1);
    `;

    indicator.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSuggestionBox(inputField, indicator);
    });

    return indicator;
}

/**
 * Toggles the suggestion box's visibility. Creates a new box if none is active for the field,
 * otherwise cleans up the existing one.
 */
function toggleSuggestionBox(inputField, indicator) {
    // If the currently active box is for the clicked field, close it.
    if (activeSuggestion && activeSuggestion.inputField === inputField) {
        activeSuggestion.cleanup();
        return;
    }
    // If any other box is open, close it before opening a new one.
    if (activeSuggestion) {
        activeSuggestion.cleanup();
    }
    // Create and show a new suggestion box.
    createSuggestionBox(inputField, indicator);
}

/**
 * Creates and manages the suggestion box popup.
 */
function createSuggestionBox(inputField, indicator) {
    const suggestionBox = document.createElement('div');
    suggestionBox.id = 'pii-suggestion-box';
    document.body.appendChild(suggestionBox);

    const detections = detectionsMap.get(inputField) || [];
    let suggestionsHTML = '';

    if (detections.length > 0) {
        suggestionsHTML = detections.map(detection => `
            <div class="suggestion-card">
                <div class="suggestion-header">PII Detected: <strong>${detection.pii_type}</strong></div>
                <div class="suggestion-body">
                    <p>Suggestion: <s>${detection.original}</s> <ins>${detection.suggestion}</ins></p>
                </div>
                <div class="suggestion-actions">
                    <button class="btn btn-primary accept-btn" data-original="${detection.original}" data-suggestion="${detection.suggestion}">Accept</button>
                    <button class="btn btn-secondary reject-btn">Reject</button>
                </div>
            </div>
        `).join('');
    } else {
        suggestionsHTML = '<p>No PII suggestions for this field.</p>';
    }

    suggestionBox.innerHTML = `
        <div class="settings-section">
            <span>Enable Monitor</span>
            <label class="toggle-switch">
                <input type="checkbox" class="pii-enable-toggle">
                <span class="slider"></span>
            </label>
        </div>
        <hr>
        ${suggestionsHTML}
    `;

    // --- Event Listener Setup ---

    // Handle Accept/Reject clicks
    suggestionBox.addEventListener('click', (e) => {
        if (e.target.classList.contains('accept-btn')) {
            const original = e.target.dataset.original;
            const suggestion = e.target.dataset.suggestion;
            const currentText = inputField.isContentEditable ? inputField.textContent : inputField.value;
            const newText = currentText.replace(original, suggestion);
            if (inputField.isContentEditable) {
                inputField.textContent = newText;
            } else {
                inputField.value = newText;
            }
            activeSuggestion.cleanup();
        }
        if (e.target.classList.contains('reject-btn')) {
            // Just close the box on reject for now
            activeSuggestion.cleanup();
        }
    });

    // Handle the enable/disable toggle
    const enableToggle = suggestionBox.querySelector('.pii-enable-toggle');
    chrome.storage.sync.get('enabled', (data) => {
        enableToggle.checked = data.enabled !== false;
    });
    enableToggle.addEventListener('change', () => {
        chrome.storage.sync.set({ enabled: enableToggle.checked });
    });

    // --- Positioning and Cleanup ---

    const updatePosition = () => {
        if (!inputField.isConnected) {
            activeSuggestion.cleanup();
            return;
        }
        const rect = inputField.getBoundingClientRect();
        suggestionBox.style.left = `${rect.right - suggestionBox.offsetWidth}px`;
        suggestionBox.style.top = `${rect.top - suggestionBox.offsetHeight - 5}px`;
    };
    updatePosition(); // Initial position

    const handleClickOutside = (event) => {
        if (!suggestionBox.contains(event.target) && event.target !== indicator) {
            activeSuggestion.cleanup();
        }
    };

    // Use setTimeout to avoid the same click event that opened the box from closing it
    setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
    }, 0);

    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition, true);

    activeSuggestion = {
        inputField,
        cleanup: () => {
            suggestionBox.remove();
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition, true);
            activeSuggestion = null;
        }
    };
}

// --- Main Logic ---

let debounceTimer;

function handleInput(event) {
    if (!isEnabled) return;

    const inputField = event.target;
    const wrapper = inputField.closest('.pii-indicator-wrapper');
    if (!wrapper) return;

    const indicator = wrapper.querySelector('.pii-indicator');
    const text = inputField.isContentEditable ? inputField.textContent : inputField.value;

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        if (text && text.trim().length > 0) {
            chrome.runtime.sendMessage({ type: 'ANALYZE_TEXT', text: text }, (response) => {
                if (chrome.runtime.lastError) {
                    console.error("Error in response:", chrome.runtime.lastError);
                    return;
                }

                const hasDetections = response && response.piiDetections && response.piiDetections.length > 0;

                if (hasDetections) {
                    indicator.style.filter = 'none';
                    detectionsMap.set(inputField, response.piiDetections);
                    // Automatically show the suggestion box.
                    createSuggestionBox(inputField, indicator);
                } else {
                    indicator.style.filter = 'grayscale(1)';
                    detectionsMap.delete(inputField);
                    // If the active box is for this field, close it.
                    if (activeSuggestion && activeSuggestion.inputField === inputField) {
                        activeSuggestion.cleanup();
                    }
                }
            });
        } else {
            indicator.style.filter = 'grayscale(1)';
            detectionsMap.delete(inputField);
            // If the active box is for this field, close it.
            if (activeSuggestion && activeSuggestion.inputField === inputField) {
                activeSuggestion.cleanup();
            }
        }
    }, 500);
}

function addIndicator(field) {
    if (field.closest('.pii-indicator-wrapper')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'pii-indicator-wrapper';
    wrapper.style.position = 'relative';

    const parent = field.parentNode;
    parent.insertBefore(wrapper, field);

    const indicator = createPiiIndicator(field);
    wrapper.appendChild(field);
    wrapper.appendChild(indicator);

    field.addEventListener('input', handleInput);
}

function injectStyles() {
    const styleId = 'pii-monitor-styles';
    if (document.getElementById(styleId)) return;

    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = `
        #pii-suggestion-box {
            position: fixed;
            background-color: white;
            border: 1px solid #dbdbdb;
            border-radius: 8px;
            padding: 16px;
            z-index: 2147483647 !important;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            width: 300px;
            font-family: sans-serif;
            font-size: 14px;
            color: #333;
        }
        #pii-suggestion-box .suggestion-card { margin-top: 10px; }
        #pii-suggestion-box p { margin: 0 0 10px 0; }
        #pii-suggestion-box button {
            border: 1px solid #ccc;
            background-color: #f0f0f0;
            padding: 5px 10px;
            cursor: pointer;
            border-radius: 4px;
            margin-right: 5px;
        }
        #pii-suggestion-box button.pii-accept-btn {
            background-color: #4CAF50;
            color: white;
            border-color: #4CAF50;
        }
        #pii-suggestion-box .settings-section { display: flex; justify-content: space-between; align-items: center; }
        #pii-suggestion-box hr { border: none; border-top: 1px solid #eee; margin: 10px 0; }
        .toggle-switch { position: relative; display: inline-block; width: 50px; height: 24px; }
        .toggle-switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: .4s; border-radius: 24px; }
        .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 4px; bottom: 4px; background-color: white; transition: .4s; border-radius: 50%; }
        input:checked + .slider { background-color: #4CAF50; }
        input:checked + .slider:before { transform: translateX(26px); }
    `;
    document.head.appendChild(style);
}

function initialize() {
    console.log('PII Data Monitor extension loaded.');

    chrome.storage.sync.get('enabled', (data) => {
        isEnabled = data.enabled !== false;
    });

    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'sync' && changes.enabled) {
            isEnabled = changes.enabled.newValue;
            if (!isEnabled && activeSuggestion) {
                activeSuggestion.cleanup();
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
