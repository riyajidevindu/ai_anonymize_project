// content.js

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
        z-index: 9998;
        display: none; /* Hidden by default */
    `;
    return indicator;
}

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
                    indicator.style.display = 'block'; // Show indicator
                } else {
                    indicator.style.display = 'none'; // Hide indicator
                }
            });
        } else {
            indicator.style.display = 'none';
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

function initialize() {
    console.log('PII Data Monitor extension loaded.');

    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'APPLY_SUGGESTION') {
            const activeElement = document.activeElement;
            if (activeElement && (activeElement.isContentEditable || activeElement.tagName === 'TEXTAREA' || activeElement.tagName === 'INPUT')) {
                const currentText = activeElement.isContentEditable ? activeElement.textContent : activeElement.value;
                const newText = currentText.replace(message.original, message.suggestion);
                if (activeElement.isContentEditable) {
                    activeElement.textContent = newText;
                } else {
                    activeElement.value = newText;
                }
            }
        }
    });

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
