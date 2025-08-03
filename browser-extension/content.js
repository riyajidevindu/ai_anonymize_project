// content.js

// --- Global State ---
let activeSuggestion = null; // { cleanup: () => {} }

// --- UI Creation ---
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
        if (activeSuggestion && activeSuggestion.suggestionBox) {
            const box = activeSuggestion.suggestionBox;
            box.style.display = box.style.display === 'none' ? 'block' : 'none';
        }
    });

    return indicator;
}

function createSuggestionBox(piiDetections, inputField) {
    // Remove any existing suggestion box
    if (activeSuggestion) {
        activeSuggestion.cleanup();
    }

    const suggestionBox = document.createElement('div');
    suggestionBox.id = 'pii-suggestion-box';
    document.body.appendChild(suggestionBox);

    const detection = piiDetections[0];
    suggestionBox.innerHTML = `
        <div style="font-size: 12px;">
            <p>PII Detected: <strong>${detection.pii_type}</strong></p>
            <p>Suggestion: <s>${detection.original}</s> <ins>${detection.suggestion}</ins></p>
            <button class="pii-accept-btn">Accept</button>
            <button class="pii-reject-btn">Reject</button>
        </div>
    `;

    const updatePosition = () => {
        if (!inputField.isConnected) {
            if (activeSuggestion) activeSuggestion.cleanup();
            return;
        }
        const rect = inputField.getBoundingClientRect();
        suggestionBox.style.left = `${rect.right - suggestionBox.offsetWidth}px`;
        suggestionBox.style.top = `${rect.top - suggestionBox.offsetHeight - 5}px`;
    };

    // Position it once initially
    updatePosition();

    const acceptBtn = suggestionBox.querySelector('.pii-accept-btn');
    const rejectBtn = suggestionBox.querySelector('.pii-reject-btn');

    const handleAccept = () => {
        const currentText = inputField.isContentEditable ? inputField.textContent : inputField.value;
        const newText = currentText.replace(detection.original, detection.suggestion);
        if (inputField.isContentEditable) {
            inputField.textContent = newText;
        } else {
            inputField.value = newText;
        }
        if (activeSuggestion) activeSuggestion.cleanup();
    };

    const handleReject = () => {
        if (activeSuggestion) activeSuggestion.cleanup();
    };

    acceptBtn.addEventListener('click', handleAccept);
    rejectBtn.addEventListener('click', handleReject);

    // Add event listeners to keep the box positioned correctly
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition, true);

    activeSuggestion = {
        suggestionBox,
        cleanup: () => {
            suggestionBox.remove();
            acceptBtn.removeEventListener('click', handleAccept);
            rejectBtn.removeEventListener('click', handleReject);
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition, true);
            activeSuggestion = null;
        }
    };
}

// --- Main Logic ---
let debounceTimer;

function handleInput(event) {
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

                if (response && response.piiDetections && response.piiDetections.length > 0) {
                    indicator.style.filter = 'none';
                    createSuggestionBox(response.piiDetections, inputField);
                } else {
                    indicator.style.filter = 'grayscale(1)';
                    if (activeSuggestion) activeSuggestion.cleanup();
                }
            });
        } else {
            indicator.style.filter = 'grayscale(1)';
            if (activeSuggestion) activeSuggestion.cleanup();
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
            position: fixed; /* Use fixed positioning */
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
        #pii-suggestion-box p {
            margin: 0 0 10px 0;
        }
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
    `;
    document.head.appendChild(style);
}

function initialize() {
    console.log('PII Data Monitor extension loaded.');
    injectStyles();
    document.querySelectorAll('textarea, input[type="text"], [contenteditable="true"]').forEach(addIndicator);

    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1) { // ELEMENT_NODE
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
