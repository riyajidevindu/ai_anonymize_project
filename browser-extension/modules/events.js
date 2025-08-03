// browser-extension/modules/events.js

let debounceTimer;
let activeSuggestion = null;
const indicatorMap = new WeakMap(); // Maps input fields to their indicators

/**
 * Toggles the suggestion box's visibility.
 * @param {HTMLElement} inputField - The field to show/hide the box for.
 * @param {HTMLElement} indicator - The indicator icon.
 */
function toggleSuggestionBox(inputField, indicator) {
    if (activeSuggestion && activeSuggestion.inputField === inputField) {
        activeSuggestion.cleanup();
        activeSuggestion = null;
        return;
    }
    if (activeSuggestion) {
        activeSuggestion.cleanup();
    }
    const detections = state.detectionsMap.get(inputField) || [];
    const { suggestionBox, cleanup } = createSuggestionBox(inputField, indicator, detections);
    activeSuggestion = { inputField, suggestionBox, cleanup };

    // Handle enable/disable toggle
    const enableToggle = suggestionBox.querySelector('.pii-enable-toggle');
    chrome.storage.sync.get('enabled', (data) => {
        enableToggle.checked = data.enabled !== false;
    });
    enableToggle.addEventListener('change', () => {
        chrome.storage.sync.set({ enabled: enableToggle.checked });
    });

    // Handle accept/reject
    suggestionBox.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-accept')) {
            const original = e.target.dataset.original;
            const suggestion = e.target.dataset.suggestion;
            const currentText = inputField.isContentEditable ? inputField.textContent : inputField.value;
            const newText = currentText.replace(original, suggestion);
            if (inputField.isContentEditable) {
                inputField.textContent = newText;
            } else {
                inputField.value = newText;
            }
            // Manually trigger the input event to re-scan the text
            inputField.dispatchEvent(new Event('input', { bubbles: true }));
            cleanup();
            activeSuggestion = null;
        }
        if (e.target.classList.contains('btn-reject')) {
            indicator.classList.remove('pii-indicator-active');
            indicator.classList.add('pii-indicator-acknowledged');
            cleanup();
            activeSuggestion = null;
        }
    });
}

/**
 * Handles the input event on a text field.
 * @param {Event} event - The input event.
 */
function handleInput(event) {
    if (!state.isEnabled) return;

    const inputField = event.target;
    const indicator = indicatorMap.get(inputField);
    if (!indicator) return;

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
                    indicator.classList.remove('pii-indicator-inactive');
                    indicator.classList.add('pii-indicator-active');
                    state.detectionsMap.set(inputField, response.piiDetections);
                    if (!activeSuggestion || activeSuggestion.inputField !== inputField) {
                        toggleSuggestionBox(inputField, indicator);
                    }
                } else {
                    indicator.classList.remove('pii-indicator-active');
                    indicator.classList.add('pii-indicator-inactive');
                    state.detectionsMap.delete(inputField);
                    if (activeSuggestion && activeSuggestion.inputField === inputField) {
                        activeSuggestion.cleanup();
                        activeSuggestion = null;
                    }
                }
            });
        } else {
            indicator.classList.remove('pii-indicator-active');
            indicator.classList.add('pii-indicator-inactive');
            state.detectionsMap.delete(inputField);
            if (activeSuggestion && activeSuggestion.inputField === inputField) {
                activeSuggestion.cleanup();
                activeSuggestion = null;
            }
        }
    }, 500);
}

/**
 * Adds a PII indicator to a text field.
 * @param {HTMLElement} field - The text field to add the indicator to.
 */
function addIndicator(field) {
    if (field.closest('.pii-indicator-wrapper')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'pii-indicator-wrapper';
    wrapper.style.position = 'relative';

    const parent = field.parentNode;
    parent.insertBefore(wrapper, field);

    wrapper.appendChild(field); // Move the field inside the wrapper
    const indicator = createPiiIndicator(field);
    wrapper.appendChild(indicator);
    indicatorMap.set(field, indicator); // Associate field with indicator

    indicator.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSuggestionBox(field, indicator);
    });

    field.addEventListener('input', handleInput);
}
