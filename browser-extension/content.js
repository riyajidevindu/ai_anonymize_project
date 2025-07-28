// content.js - Ultra-safe version with comprehensive error handling
(function() {
  'use strict';
  
  // Prevent multiple instances
  if (window.piiMonitorExtensionLoaded) {
    console.log('PII Monitor already loaded, skipping...');
    return;
  }
  window.piiMonitorExtensionLoaded = true;

  console.log('🛡️ PII Monitor Extension initializing on:', window.location.hostname);

  class SafePIIMonitor {
    constructor() {
      this.violations = [];
      this.isReady = false;
      this.retryCount = 0;
      this.maxRetries = 3;
      this.iconId = 'pii-monitor-safe-icon';
      
      this.piiPatterns = {
        email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
        phone: /(\+\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}/g,
        ssn: /\b\d{3}-?\d{2}-?\d{4}\b/g,
        creditCard: /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g
      };
      
      this.safeInit();
    }

    safeInit() {
      try {
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => this.safeStart());
        } else {
          setTimeout(() => this.safeStart(), 500); // Give page time to settle
        }
      } catch (error) {
        console.error('PII Monitor init error:', error);
      }
    }

    safeStart() {
      try {
        this.waitForSafeDOM(() => {
          this.createSafeIcon();
          this.setupSafeMonitoring();
          this.isReady = true;
          console.log('✅ PII Monitor safely activated');
        });
      } catch (error) {
        console.error('PII Monitor start error:', error);
        this.retryStart();
      }
    }

    waitForSafeDOM(callback) {
      const checkDOM = () => {
        try {
          if (document && document.body && document.body.appendChild) {
            callback();
          } else {
            setTimeout(checkDOM, 200);
          }
        } catch (error) {
          console.error('DOM check error:', error);
          setTimeout(checkDOM, 500);
        }
      };
      checkDOM();
    }

    retryStart() {
      if (this.retryCount < this.maxRetries) {
        this.retryCount++;
        console.log(`Retrying PII Monitor start (${this.retryCount}/${this.maxRetries})...`);
        setTimeout(() => this.safeStart(), 2000);
      } else {
        console.error('PII Monitor failed to start after max retries');
      }
    }

    createSafeIcon() {
      try {
        // Safely remove existing icon
        this.safeRemoveElement(this.iconId);

        // Verify we can create elements
        if (!document.createElement) {
          throw new Error('Cannot create elements');
        }

        const container = document.createElement('div');
        if (!container) {
          throw new Error('Failed to create container');
        }

        container.id = this.iconId;
        
        // Set styles safely
        this.setSafeStyles(container, {
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: '2147483647',
          width: '48px',
          height: '48px',
          background: 'linear-gradient(135deg, #4CAF50, #45a049)',
          borderRadius: '50%',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '12px',
          fontWeight: '600',
          transition: 'all 0.3s ease',
          border: '2px solid rgba(255,255,255,0.9)'
        });

        // Create inner content safely
        const innerDiv = document.createElement('div');
        this.setSafeStyles(innerDiv, {
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        });

        // Create SVG icon safely
        const svg = this.createSafeSVG();
        if (svg) {
          innerDiv.appendChild(svg);
        }

        // Create count badge safely
        const countBadge = document.createElement('span');
        countBadge.id = this.iconId + '-count';
        countBadge.textContent = '0';
        this.setSafeStyles(countBadge, {
          position: 'absolute',
          top: '-8px',
          right: '-8px',
          background: '#FF1744',
          color: 'white',
          borderRadius: '50%',
          width: '20px',
          height: '20px',
          display: 'none',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '10px',
          fontWeight: '700',
          border: '2px solid white'
        });

        innerDiv.appendChild(countBadge);
        container.appendChild(innerDiv);

        // Add safe event listeners
        this.addSafeEventListeners(container);

        // Safely append to body
        if (document.body && document.body.appendChild) {
          document.body.appendChild(container);
          console.log('✅ Icon created successfully');
        } else {
          throw new Error('Cannot append to body');
        }

      } catch (error) {
        console.error('Error creating safe icon:', error);
        // Retry once
        if (this.retryCount === 0) {
          setTimeout(() => this.createSafeIcon(), 1000);
        }
      }
    }

    setSafeStyles(element, styles) {
      try {
        if (!element || !element.style) return;
        
        Object.entries(styles).forEach(([prop, value]) => {
          try {
            element.style[prop] = value;
          } catch (styleError) {
            console.warn('Failed to set style:', prop, styleError);
          }
        });
      } catch (error) {
        console.error('Error setting styles:', error);
      }
    }

    createSafeSVG() {
      try {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'currentColor');

        const path1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path1.setAttribute('d', 'M12 2L2 7V10C2 16 6 20.5 12 22C18 20.5 22 16 22 10V7L12 2Z');

        const path2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path2.setAttribute('d', 'M9 12L11 14L15 10');
        path2.setAttribute('stroke', 'white');
        path2.setAttribute('stroke-width', '2');
        path2.setAttribute('fill', 'none');
        path2.setAttribute('stroke-linecap', 'round');

        svg.appendChild(path1);
        svg.appendChild(path2);
        
        return svg;
      } catch (error) {
        console.error('Error creating SVG:', error);
        return null;
      }
    }

    addSafeEventListeners(container) {
      try {
        // Hover effects
        container.addEventListener('mouseenter', () => {
          try {
            container.style.transform = 'scale(1.1)';
          } catch (error) {
            console.warn('Hover effect error:', error);
          }
        });
        
        container.addEventListener('mouseleave', () => {
          try {
            container.style.transform = 'scale(1)';
          } catch (error) {
            console.warn('Hover effect error:', error);
          }
        });

        // Click handler
        container.addEventListener('click', () => {
          try {
            this.showSafeAlert();
          } catch (error) {
            console.warn('Click handler error:', error);
          }
        });

      } catch (error) {
        console.error('Error adding event listeners:', error);
      }
    }

    safeRemoveElement(id) {
      try {
        const existing = document.getElementById(id);
        if (existing && existing.parentNode) {
          existing.parentNode.removeChild(existing);
        }
      } catch (error) {
        console.warn('Error removing element:', error);
      }
    }

    setupSafeMonitoring() {
      try {
        this.monitorSafeInputs();
        this.observeSafeElements();
      } catch (error) {
        console.error('Error setting up monitoring:', error);
      }
    }

    monitorSafeInputs() {
      const selectors = [
        'textarea',
        'input[type="text"]',
        'input[type="email"]',
        '[contenteditable="true"]',
        '[role="textbox"]'
      ];

      selectors.forEach(selector => {
        try {
          const elements = document.querySelectorAll(selector);
          if (elements) {
            elements.forEach(input => this.attachSafeToInput(input));
          }
        } catch (error) {
          console.warn('Error monitoring selector:', selector, error);
        }
      });
    }

    attachSafeToInput(input) {
      try {
        if (!input || input.dataset?.piiMonitored) return;
        
        if (input.dataset) {
          input.dataset.piiMonitored = 'true';
        }

        const safeAnalyze = () => {
          try {
            const text = input.value || input.textContent || input.innerText || '';
            this.safeAnalyzeText(text);
          } catch (analyzeError) {
            console.warn('Analysis error:', analyzeError);
          }
        };

        input.addEventListener('input', safeAnalyze);
        input.addEventListener('paste', () => setTimeout(safeAnalyze, 100));
        input.addEventListener('focus', () => this.safeShowIcon());

      } catch (error) {
        console.warn('Error attaching to input:', error);
      }
    }

    observeSafeElements() {
      try {
        if (!window.MutationObserver) return;

        const observer = new MutationObserver((mutations) => {
          try {
            mutations.forEach((mutation) => {
              if (mutation.addedNodes) {
                mutation.addedNodes.forEach((node) => {
                  try {
                    if (node.nodeType === 1 && node.tagName) { // Element node
                      if (this.isSafeInputElement(node)) {
                        this.attachSafeToInput(node);
                      }
                      
                      if (node.querySelectorAll) {
                        const inputs = node.querySelectorAll('textarea, input[type="text"], input[type="email"], [contenteditable="true"], [role="textbox"]');
                        if (inputs) {
                          inputs.forEach(input => this.attachSafeToInput(input));
                        }
                      }
                    }
                  } catch (nodeError) {
                    // Silently ignore node processing errors
                  }
                });
              }
            });
          } catch (mutationError) {
            console.warn('Mutation processing error:', mutationError);
          }
        });

        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['contenteditable', 'role']
        });

      } catch (error) {
        console.error('Error setting up observer:', error);
      }
    }

    isSafeInputElement(element) {
      try {
        if (!element || !element.tagName) return false;
        const tag = element.tagName.toLowerCase();
        return tag === 'textarea' || 
               (tag === 'input' && ['text', 'email'].includes(element.type)) ||
               element.contentEditable === 'true' ||
               element.getAttribute('role') === 'textbox';
      } catch (error) {
        return false;
      }
    }

    safeAnalyzeText(text) {
      try {
        if (!text || text.length < 3) {
          this.safeUpdateIcon(0);
          return;
        }

        const violations = [];
        
        Object.entries(this.piiPatterns).forEach(([type, pattern]) => {
          try {
            const matches = text.match(pattern);
            if (matches && matches.length > 0) {
              violations.push({
                type,
                count: matches.length,
                matches: matches.slice(0, 3)
              });
            }
          } catch (patternError) {
            console.warn('Pattern matching error:', patternError);
          }
        });

        this.violations = violations;
        this.safeUpdateIcon(violations.length);

        if (violations.length > 0) {
          this.safeSendToBackground(violations);
        }

      } catch (error) {
        console.error('Text analysis error:', error);
      }
    }

    safeUpdateIcon(count) {
      try {
        const icon = document.getElementById(this.iconId);
        const countElement = document.getElementById(this.iconId + '-count');
        
        if (!icon) return;

        if (count > 0) {
          // Warning state
          icon.style.background = 'linear-gradient(135deg, #FF5722, #E64A19)';
          if (countElement) {
            countElement.textContent = count.toString();
            countElement.style.display = 'flex';
          }
        } else {
          // Safe state
          icon.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
          if (countElement) {
            countElement.style.display = 'none';
          }
        }
      } catch (error) {
        console.warn('Icon update error:', error);
      }
    }

    safeShowIcon() {
      try {
        const icon = document.getElementById(this.iconId);
        if (icon) {
          icon.style.display = 'flex';
          icon.style.opacity = '1';
        }
      } catch (error) {
        console.warn('Show icon error:', error);
      }
    }

    showSafeAlert() {
      try {
        if (this.violations.length === 0) {
          alert('✅ No PII data detected on this page.');
          return;
        }

        const details = this.violations.map(v => 
          `• ${v.type.toUpperCase()}: ${v.count} found`
        ).join('\n');

        alert(`⚠️ PII Data Detected!\n\n${details}\n\nPlease review your input before submitting.`);
      } catch (error) {
        console.error('Alert error:', error);
      }
    }

    safeSendToBackground(violations) {
      try {
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
          chrome.runtime.sendMessage({
            type: 'PII_DETECTED',
            data: {
              pii_type: violations.map(v => v.type).join(', '),
              content: violations.map(v => v.matches[0]).join(', '),
              url: window.location.href,
              timestamp: new Date().toISOString(),
              severity: violations.some(v => ['ssn', 'creditCard'].includes(v.type)) ? 'high' : 'medium',
              count: violations.length
            }
          });
        }
      } catch (error) {
        console.warn('Background message error:', error);
      }
    }
  }

  // Initialize with multiple safety checks
  function safeInitialize() {
    try {
      new SafePIIMonitor();
    } catch (error) {
      console.error('Failed to initialize PII Monitor:', error);
    }
  }

  // Try multiple initialization strategies
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', safeInitialize);
  } else {
    safeInitialize();
  }

  // Backup initialization
  setTimeout(safeInitialize, 1000);
  
})();