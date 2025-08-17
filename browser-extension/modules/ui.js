// browser-extension/modules/ui.js

/**
 * Creates the small indicator icon next to an input field.
 * @param {HTMLElement} inputField - The field to attach the indicator to.
 * @returns {HTMLElement} The indicator element.
 */
function createPiiIndicator(inputField) {
    const indicator = document.createElement('img');
    try {
        indicator.src = chrome.runtime.getURL('icons/logo.png');
    } catch (error) {
        console.warn('Failed to get extension URL:', error);
        // Hide the indicator if the URL can't be resolved
        indicator.style.display = 'none';
    }
    indicator.className = 'pii-indicator pii-indicator-inactive';
    return indicator;
}

/**
 * Creates and manages the suggestion box popup.
 * @param {HTMLElement} inputField - The field the suggestion is for.
 * @param {HTMLElement} indicator - The indicator icon associated with the field.
 * @param {Array} detections - The array of PII detections.
 * @param {string} redactedText - The fully redacted text.
 * @returns {object} An object with a `cleanup` method to remove the box.
 */
function createSuggestionBox(inputField, indicator, detections, redactedText) {
    const suggestionBox = document.createElement('div');
    suggestionBox.id = 'pii-suggestion-box';
    document.body.appendChild(suggestionBox);

    let suggestionsHTML = '';
    if (detections.length > 0) {
        suggestionsHTML = `
            <div class="suggestion-card">
                <div class="suggestion-header">
                    <strong>Suggested Redaction:</strong>
                </div>
                <div class="suggestion-body">
                    <p>${redactedText}</p>
                </div>
                <div class="suggestion-actions">
                    <button class="btn btn-accept-all">Accept All</button>
                    <button class="btn btn-reject">Reject</button>
                </div>
            </div>
        `;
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

    const updatePosition = () => {
        if (!indicator.isConnected) {
            cleanup();
            return;
        }
        const rect = indicator.getBoundingClientRect();
        const boxHeight = suggestionBox.offsetHeight;
        const boxWidth = suggestionBox.offsetWidth;
        const windowHeight = window.innerHeight;
        const windowWidth = window.innerWidth;
        const margin = 5; // 5px margin from window edges

        let top = rect.bottom + margin;
        let left = rect.left;

        // If it goes off the bottom, flip to the top
        if (top + boxHeight > windowHeight) {
            top = rect.top - boxHeight - margin;
        }

        // If it's still off the top (e.g., small screen), push it down
        if (top < 0) {
            top = margin;
        }

        // If it goes off the right, align to the right edge
        if (left + boxWidth > windowWidth) {
            left = windowWidth - boxWidth - margin;
        }
        
        // If it goes off the left, align to the left edge
        if (left < 0) {
            left = margin;
        }

        suggestionBox.style.left = `${left}px`;
        suggestionBox.style.top = `${top}px`;
    };

    const handleClickOutside = (event) => {
        if (!suggestionBox.contains(event.target) && event.target !== indicator) {
            cleanup();
        }
    };

    const cleanup = () => {
        suggestionBox.remove();
        document.removeEventListener('mousedown', handleClickOutside);
        window.removeEventListener('scroll', updatePosition, true);
        window.removeEventListener('resize', updatePosition, true);
    };

    updatePosition();
    setTimeout(() => document.addEventListener('mousedown', handleClickOutside), 0);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition, true);

    return { suggestionBox, cleanup };
}

/**
 * Injects the necessary CSS styles into the page.
 */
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
        #pii-suggestion-box .suggestion-card {
            border-top: 1px solid #eee;
            padding-top: 10px;
        }
        #pii-suggestion-box .suggestion-header {
            font-size: 12px;
            color: #666;
            margin-bottom: 8px;
        }
        #pii-suggestion-box .suggestion-body {
            font-size: 14px;
            margin-bottom: 12px;
        }
        #pii-suggestion-box .suggestion-actions {
            display: flex;
            gap: 8px;
        }
        #pii-suggestion-box .btn {
            flex: 1;
            padding: 8px 12px;
            border-radius: 6px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            border: 1px solid transparent;
        }
        #pii-suggestion-box .btn-accept {
            background-color: #4CAF50;
            color: white;
            border-color: #4CAF50;
        }
        #pii-suggestion-box .btn-accept:hover {
            background-color: #45a049;
        }
        #pii-suggestion-box .btn-reject {
            background-color: transparent;
            color: #666;
            border-color: #ccc;
        }
        #pii-suggestion-box .btn-reject:hover {
            background-color: #f0f0f0;
        }
        #pii-suggestion-box .settings-section { display: flex; justify-content: space-between; align-items: center; }
        #pii-suggestion-box hr { border: none; border-top: 1px solid #eee; margin: 10px 0; }
        .toggle-switch { position: relative; display: inline-block; width: 50px; height: 24px; }
        .toggle-switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: .4s; border-radius: 24px; }
        .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 4px; bottom: 4px; background-color: white; transition: .4s; border-radius: 50%; }
        input:checked + .slider { background-color: #4CAF50; }
        input:checked + .slider:before { transform: translateX(26px); }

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
        }
        .pii-indicator-active {
            filter: none;
            background-color: #ffebee; /* Light red background */
            animation: pii-pulse 1.5s infinite;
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
    document.head.appendChild(style);
}
