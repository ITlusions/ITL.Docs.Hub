// Initialize Mermaid with Material for MkDocs
document.addEventListener("DOMContentLoaded", function() {
  // Check if Mermaid is loaded
  if (typeof mermaid !== 'undefined') {
    // Configure Mermaid
    mermaid.initialize({
      startOnLoad: true,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'var(--md-text-font-family)',
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true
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
      // Support for dark mode
      themeVariables: {
        primaryColor: '#1976d2',
        primaryTextColor: 'var(--md-default-fg-color)',
        primaryBorderColor: '#1976d2',
        lineColor: 'var(--md-default-fg-color--light)',
        secondaryColor: '#f5f5f5',
        tertiaryColor: '#fff'
      }
    });

    // Re-initialize Mermaid when navigating with instant loading
    document.addEventListener("DOMContentSwitch", function() {
      if (typeof mermaid !== 'undefined') {
        mermaid.init();
      }
    });

    // Handle theme switching
    var observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-md-color-scheme') {
          // Re-initialize with appropriate theme
          const isDark = document.body.getAttribute('data-md-color-scheme') === 'slate';
          mermaid.initialize({
            theme: isDark ? 'dark' : 'default',
            startOnLoad: true,
            securityLevel: 'loose',
            fontFamily: 'var(--md-text-font-family)',
            themeVariables: {
              primaryColor: isDark ? '#82b1ff' : '#1976d2',
              primaryTextColor: 'var(--md-default-fg-color)',
              primaryBorderColor: isDark ? '#82b1ff' : '#1976d2',
              lineColor: 'var(--md-default-fg-color--light)',
              secondaryColor: isDark ? '#424242' : '#f5f5f5',
              tertiaryColor: isDark ? '#616161' : '#fff'
            }
          });
          // Re-render all diagrams
          const diagrams = document.querySelectorAll('.mermaid');
          diagrams.forEach(function(diagram) {
            diagram.removeAttribute('data-processed');
          });
          mermaid.init();
        }
      });
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['data-md-color-scheme']
    });
  }
});