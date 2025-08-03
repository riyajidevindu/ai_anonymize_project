document.addEventListener('DOMContentLoaded', () => {
    const suggestionsContainer = document.getElementById('suggestions-container');
    const suggestionTemplate = document.getElementById('suggestion-template');

    chrome.storage.local.get('latestDetections', (result) => {
        const detections = result.latestDetections;

        if (detections && detections.length > 0) {
            detections.forEach((detection, index) => {
                const card = suggestionTemplate.content.cloneNode(true);

                card.querySelector('.pii-type').textContent = detection.pii_type;
                card.querySelector('.original-text').textContent = detection.original;
                card.querySelector('.suggestion-text').textContent = detection.suggestion;

                const acceptBtn = card.querySelector('.accept-btn');
                const rejectBtn = card.querySelector('.reject-btn');

                acceptBtn.addEventListener('click', () => {
                    sendMessageToContentScript({
                        type: 'APPLY_SUGGESTION',
                        original: detection.original,
                        suggestion: detection.suggestion
                    });
                    removeSuggestion(index);
                });

                rejectBtn.addEventListener('click', () => {
                    removeSuggestion(index);
                });

                suggestionsContainer.appendChild(card);
            });
        } else {
            suggestionsContainer.innerHTML = '<p>No PII detected.</p>';
        }
    });

    function removeSuggestion(index) {
        chrome.storage.local.get('latestDetections', (result) => {
            const detections = result.latestDetections || [];
            detections.splice(index, 1);
            chrome.storage.local.set({ 'latestDetections': detections }, () => {
                // Refresh the popup
                window.location.reload();
            });
        });
    }

    function sendMessageToContentScript(message) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, message);
            }
        });
    }
});
