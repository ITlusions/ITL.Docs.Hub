// Initialize Mermaid with Material for MkDocs
document.addEventListener("DOMContentLoaded", function() {
  // Wait for Mermaid to load from CDN
  function initMermaid() {
    if (typeof mermaid !== 'undefined') {
      // Configure Mermaid
      mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'loose',
        fontFamily: '"Roboto", "Helvetica Neue", sans-serif',
        flowchart: {
          useMaxWidth: true,
          htmlLabels: true,
          curve: 'linear'
        },
        sequence: {
          useMaxWidth: true
        },
        gantt: {
          useMaxWidth: true
        },
        journey: {
          useMaxWidth: true
        },
        pie: {
          useMaxWidth: true
        },
        themeVariables: {
          primaryColor: '#1976d2',
          primaryTextColor: '#333333',
          primaryBorderColor: '#1976d2',
          lineColor: '#333333',
          secondaryColor: '#f5f5f5',
          tertiaryColor: '#ffffff'
        }
      });

      // Find and render all mermaid diagrams
      function renderMermaidDiagrams() {
        const mermaidElements = document.querySelectorAll('pre code.language-mermaid, .mermaid');
        
        mermaidElements.forEach((element, index) => {
          if (element.tagName === 'CODE' && element.parentElement.tagName === 'PRE') {
            // Convert code block to mermaid div
            const mermaidText = element.textContent;
            const mermaidDiv = document.createElement('div');
            mermaidDiv.className = 'mermaid';
            mermaidDiv.textContent = mermaidText;
            element.parentElement.replaceWith(mermaidDiv);
          }
        });

        // Render all mermaid elements
        mermaid.run();
      }

      // Initial render
      renderMermaidDiagrams();

      // Re-render on navigation (for instant loading)
      document.addEventListener("DOMContentSwitch", function() {
        setTimeout(renderMermaidDiagrams, 100);
      });

    } else {
      // Retry if Mermaid hasn't loaded yet
      setTimeout(initMermaid, 100);
    }
  }

  // Start initialization
  initMermaid();
});