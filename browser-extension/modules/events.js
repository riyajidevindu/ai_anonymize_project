// browser-extension/modules/events.js

/**
 * Debounce function to limit the rate at which a function gets called.
 */
function debounce(func, delay) {
    let timeout;
    return function(...args) {
        const context = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), delay);
    };
}

/**
 * Handles the input event on a text field.
 */
const handleInput = debounce(async (event) => {
    if (!state.isEnabled) return;

    const element = event.target;
    const text = element.value || element.textContent;

    if (text.trim().length === 0) {
        state.detectionsMap.delete(element);
        updateIndicatorStatus(element);
        if (state.activeSuggestion && state.activeSuggestion.element === element) {
            state.activeSuggestion.cleanup();
            state.activeSuggestion = null;
        }
        return;
    }

    try {
        if (chrome.runtime?.id) {
            const response = await chrome.runtime.sendMessage({
                type: 'analyze-text',
                text: text
            });
            console.log('[Content Script] Received response from background:', response);

            if (response) {
                let detections;
                let redacted_text;

                // Handle both old (array) and new (object) response formats
                if (Array.isArray(response)) {
                    detections = response;
                    redacted_text = redactWithDetections(text, detections);
                } else {
                    detections = response.detections;
                    redacted_text = response.redacted_text;
                }

                if (detections && detections.length > 0) {
                    state.detectionsMap.set(element, { detections, redacted_text });
                } else {
                    state.detectionsMap.delete(element);
                }
            } else {
                state.detectionsMap.delete(element);
            }
        }
        updateIndicatorStatus(element, true);

    } catch (error) {
        console.error('Error analyzing text:', error);
    }
}, 500);

// Build a tolerant regex pattern for a detection.original allowing flexible separators.
function buildLooseRegex(original) {
    const tokens = original
        .trim()
        .split(/[^A-Za-z0-9]+/)
        .filter(Boolean)
        .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (tokens.length === 0) return null;
    const pattern = tokens.join('[^A-Za-z0-9]*');
    return new RegExp(pattern, 'gi');
}

function redactWithDetections(text, detections) {
    // Sort to replace longer normalized originals first
    const dets = [...detections].sort((a, b) => (
        (b.original || '').replace(/[^A-Za-z0-9]/g, '').length - (a.original || '').replace(/[^A-Za-z0-9]/g, '').length
    ));
    let out = text;
    for (const d of dets) {
        const re = buildLooseRegex(d.original || '');
        if (re) out = out.replace(re, d.suggestion || '');
    }
    return out;
}

/**
 * Adds event listeners to a text field.
 */
function addEventListeners(element) {
    element.addEventListener('input', handleInput);
    
    const indicatorData = state.indicatorsMap.get(element);
    if (indicatorData && indicatorData.container) {
        const indicator = indicatorData.container.shadowRoot.querySelector('.pii-indicator');
        if (indicator) {
            indicator.addEventListener('click', (event) => {
                event.stopPropagation();
                handleIndicatorClick(element);
            });
        }
    }
}

/**
 * Logs the user's action (accept/reject) to the backend.
 * @param {boolean} userAccepted - Whether the user accepted the suggestion.
 * @param {string} userInputs - The original text entered by the user.
 * @param {string} anonymizedInputs - The suggested (redacted) text.
 * @param {Array} detections - The array of PII detections from the model.
 */
async function logUserAction(userAccepted, userInputs, anonymizedInputs, detections) {
    try {
        // In a real application, you would get the user_id and device_info
        // from a secure source, perhaps via the background script after login.
        const payload = {
            user_id: 1, // Placeholder
            user_inputs: userInputs,
            anonymized_inputs: anonymizedInputs,
            source_app: window.location.hostname,
            device_info: navigator.userAgent,
            user_accepted: userAccepted,
            detections: detections, // Add detections to the payload
        };

        const response = await fetch('http://localhost:8080/log-action', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        console.log('User action logged successfully.');

    } catch (error) {
        console.error('Error logging user action:', error);
    }
}

/**
 * Handles the click event on a PII indicator.
 * @param {HTMLElement} element - The input field associated with the indicator.
 */
function handleIndicatorClick(element) {
    if (state.activeSuggestion) {
        state.activeSuggestion.cleanup();
        state.activeSuggestion = null;
    }

    const { detections, redacted_text } = state.detectionsMap.get(element) || { detections: [], redacted_text: '' };
    const original_text = element.value || element.textContent;
    const indicatorData = state.indicatorsMap.get(element);

    if (!indicatorData || !indicatorData.container) {
        console.error('Could not find indicator for element:', element);
        return;
    }
    
    const { suggestionBox, cleanup } = createSuggestionBox(element, indicatorData.container, detections, redacted_text);
    state.activeSuggestion = { element, cleanup };

    // Handle enable/disable toggle from within the suggestion box
    const toggle = suggestionBox.querySelector('.pii-enable-toggle');
    toggle.checked = state.isEnabled;
    toggle.addEventListener('change', () => {
        chrome.storage.sync.set({ enabled: toggle.checked });
    });

    // Handle accept/reject actions
    suggestionBox.addEventListener('click', (event) => {
        if (event.target.classList.contains('btn-accept-all')) {
            if (element.value) {
                element.value = redacted_text;
            } else {
                element.textContent = redacted_text;
            }
            logUserAction(true, original_text, redacted_text, detections);
            // Re-analyze after replacement
            handleInput({ target: element });
            cleanup();
        }
        if (event.target.classList.contains('btn-reject')) {
            logUserAction(false, original_text, redacted_text, detections);
            cleanup();
        }
    });
}
