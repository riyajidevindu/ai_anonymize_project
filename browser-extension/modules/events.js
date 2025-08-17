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
        let detections;
        if (chrome.runtime?.id) {
            detections = await chrome.runtime.sendMessage({
                type: 'analyze-text',
                text: text
            });
        }

        if (detections && detections.length > 0) {
            state.detectionsMap.set(element, detections);
        } else {
            state.detectionsMap.delete(element);
        }
        updateIndicatorStatus(element);

    } catch (error) {
        console.error('Error analyzing text:', error);
    }
}, 500);

/**
 * Adds event listeners to a text field.
 */
function addEventListeners(element) {
    element.addEventListener('input', handleInput);
    
    const indicator = state.indicatorsMap.get(element);
    if (indicator) {
        indicator.addEventListener('click', (event) => {
            event.stopPropagation();
            handleIndicatorClick(element);
        });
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

    const detections = state.detectionsMap.get(element) || [];
    const indicator = state.indicatorsMap.get(element);
    
    const { suggestionBox, cleanup } = createSuggestionBox(element, indicator, detections);
    state.activeSuggestion = { element, cleanup };

    // Handle enable/disable toggle from within the suggestion box
    const toggle = suggestionBox.querySelector('.pii-enable-toggle');
    toggle.checked = state.isEnabled;
    toggle.addEventListener('change', () => {
        chrome.storage.sync.set({ enabled: toggle.checked });
    });

    // Handle accept/reject actions
    suggestionBox.addEventListener('click', (event) => {
        if (event.target.classList.contains('btn-accept')) {
            const original = event.target.dataset.original;
            const suggestion = event.target.dataset.suggestion;
            
            if (element.value) {
                element.value = element.value.replace(original, suggestion);
            } else {
                element.textContent = element.textContent.replace(original, suggestion);
            }

            // Re-analyze after replacement
            handleInput({ target: element });
            cleanup();
        }
        if (event.target.classList.contains('btn-reject')) {
            // For now, rejecting just closes the box.
            // Future enhancement: "ignore" this specific detection.
            cleanup();
        }
    });
}
