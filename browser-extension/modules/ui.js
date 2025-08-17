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
            <div class="suggestion-header">
                <strong>Suggested Redaction</strong>
            </div>
            <div class="suggestion-body">
                <p>${redactedText}</p>
            </div>
            <div class="suggestion-actions">
                <button class="btn btn-reject">Reject</button>
                <button class="btn btn-accept-all">Accept All</button>
            </div>
        `;
    } else {
        suggestionsHTML = `
            <div class="suggestion-header">
                <strong>No Suggestions</strong>
            </div>
            <div class="suggestion-body">
                <p>No PII suggestions for this field.</p>
            </div>
        `;
    }

    suggestionBox.innerHTML = `
        ${suggestionsHTML}
        <div class="settings-section">
            <span>Enable PII Monitoring</span>
            <label class="toggle-switch">
                <input type="checkbox" class="pii-enable-toggle">
                <span class="slider"></span>
            </label>
        </div>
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
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        #pii-suggestion-box {
            position: fixed;
            background-color: #ffffff;
            border: 1px solid #e0e0e0;
            border-radius: 12px;
            padding: 0;
            z-index: 2147483647 !important;
            box-shadow: 0 8px 24px rgba(0,0,0,0.1);
            width: 320px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
            font-size: 14px;
            color: #333;
            animation: fadeIn 0.2s ease-out;
            overflow: hidden;
        }

        #pii-suggestion-box .suggestion-header {
            padding: 12px 16px;
            background-color: #f7f7f7;
            border-bottom: 1px solid #e0e0e0;
        }

        #pii-suggestion-box .suggestion-header strong {
            font-weight: 600;
            color: #222;
        }

        #pii-suggestion-box .suggestion-body {
            padding: 16px;
            line-height: 1.5;
        }

        #pii-suggestion-box .suggestion-body p {
            margin: 0;
            background-color: #f0f0f0;
            padding: 8px 12px;
            border-radius: 6px;
            word-wrap: break-word;
        }

        #pii-suggestion-box .suggestion-actions {
            display: flex;
            gap: 8px;
            padding: 0 16px 16px;
        }

        #pii-suggestion-box .btn {
            flex: 1;
            padding: 10px 16px;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            border: none;
            font-size: 14px;
        }

        #pii-suggestion-box .btn-accept-all {
            background-color: #4CAF50;
            color: white;
        }

        #pii-suggestion-box .btn-accept-all:hover {
            background-color: #45a049;
        }

        #pii-suggestion-box .btn-reject {
            background-color: #e0e0e0;
            color: #333;
        }

        #pii-suggestion-box .btn-reject:hover {
            background-color: #d0d0d0;
        }

        #pii-suggestion-box .settings-section {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 16px;
            background-color: #f7f7f7;
            border-top: 1px solid #e0e0e0;
            font-size: 13px;
        }

        .toggle-switch { position: relative; display: inline-block; width: 40px; height: 20px; }
        .toggle-switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: .4s; border-radius: 20px; }
        .slider:before { position: absolute; content: ""; height: 14px; width: 14px; left: 3px; bottom: 3px; background-color: white; transition: .4s; border-radius: 50%; }
        input:checked + .slider { background-color: #4CAF50; }
        input:checked + .slider:before { transform: translateX(20px); }
    `;
    document.head.appendChild(style);
}
