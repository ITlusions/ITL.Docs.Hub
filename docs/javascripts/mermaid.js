// Initialize Mermaid with Material for MkDocs
document.addEventListener("DOMContentLoaded", function() {
  // Initialize Mermaid (local file should be loaded by now)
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
      // Look for code blocks with language-mermaid class
      const codeBlocks = document.querySelectorAll('pre code.language-mermaid');
      
      codeBlocks.forEach((codeElement) => {
        // Get the mermaid text content
        const mermaidText = codeElement.textContent;
        
        // Create a new div element for the mermaid diagram
        const mermaidDiv = document.createElement('div');
        mermaidDiv.className = 'mermaid';
        mermaidDiv.textContent = mermaidText;
        
        // Replace the pre/code block with the mermaid div
        codeElement.parentElement.replaceWith(mermaidDiv);
      });

      // Also look for existing mermaid divs
      const mermaidDivs = document.querySelectorAll('.mermaid');
      
      // Render all mermaid elements
      if (mermaidDivs.length > 0) {
        mermaid.run();
      }
    }

    // Initial render
    renderMermaidDiagrams();

    // Re-render on navigation (for instant loading)
    document.addEventListener("DOMContentSwitch", function() {
      setTimeout(renderMermaidDiagrams, 100);
    });
  } else {
    console.error('Mermaid library not loaded');
  }
});