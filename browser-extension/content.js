// content.js

// --- PII Masking and Unmasking ---
let isMasked = false;

function maskPII(text) {
  // Email
  text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL MASKED]');
  // Phone
  text = text.replace(/(\+\d{1,3}[- ]?)?\d{10}/g, '[PHONE MASKED]');
  // SSN
  text = text.replace(/\b\d{3}-?\d{2}-?\d{4}\b/g, '[SSN MASKED]');
  // Credit Card
  text = text.replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CREDIT CARD MASKED]');
  
  return text;
}

function handleMasking(inputField) {
  const originalText = inputField.getAttribute('data-original-text') || inputField.value;
  
  if (!isMasked) {
    inputField.setAttribute('data-original-text', inputField.value);
    inputField.value = maskPII(inputField.value);
    isMasked = true;
  } else {
    inputField.value = originalText;
    isMasked = false;
  }
}

// --- Communication with Tauri Backend ---
async function analyzeTextWithTauri(text) {
  try {
    // Use `window.__TAURI_INVOKE__` to call the command
    const results = await window.__TAURI_INVOKE__('analyze_text_for_pii', { text });
    return results;
  } catch (error) {
    console.error('Error calling Tauri command:', error);
    return [];
  }
}

// --- UI Injection ---
function createPIIWarning(inputField, piiDetections) {
  let warningDiv = inputField.nextElementSibling;
  
  if (!warningDiv || !warningDiv.classList.contains('pii-warning-container')) {
    warningDiv = document.createElement('div');
    warningDiv.className = 'pii-warning-container';
    inputField.parentNode.insertBefore(warningDiv, inputField.nextSibling);
  }
  
  warningDiv.innerHTML = `
    <div style="color: red; font-size: 12px; margin-top: 5px;">
      <strong>Warning:</strong> Potential PII detected: ${piiDetections.join(', ')}
      <button class="mask-button" style="margin-left: 10px;">Mask</button>
    </div>
  `;
  
  warningDiv.querySelector('.mask-button').addEventListener('click', () => {
    handleMasking(inputField);
  });
}

function removePIIWarning(inputField) {
  const warningDiv = inputField.nextElementSibling;
  if (warningDiv && warningDiv.classList.contains('pii-warning-container')) {
    warningDiv.remove();
  }
}

// --- Main Logic ---
let debounceTimer;

function handleInput(event) {
  const inputField = event.target;
  const text = inputField.value;

  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    if (text.trim().length > 0) {
      const piiDetections = await analyzeTextWithTauri(text);
      
      if (piiDetections.length > 0) {
        createPIIWarning(inputField, piiDetections);
      } else {
        removePIIWarning(inputField);
      }
    } else {
      removePIIWarning(inputField);
    }
  }, 500); // Debounce for 500ms
}

// Attach listeners to input fields
function initialize() {
  console.log('PII Data Monitor extension loaded.');
  
  // Find all textareas and input fields
  const inputFields = document.querySelectorAll('textarea, input[type="text"], [contenteditable="true"]');
  
  inputFields.forEach(field => {
    field.addEventListener('input', handleInput);
  });

  // Use a MutationObserver to detect new input fields added to the page
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1) { // Element node
          if (node.matches('textarea, input[type="text"], [contenteditable="true"]')) {
            node.addEventListener('input', handleInput);
          }
          node.querySelectorAll('textarea, input[type="text"], [contenteditable="true"]').forEach(field => {
            field.addEventListener('input', handleInput);
          });
        }
      });
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Run initialization
initialize();
