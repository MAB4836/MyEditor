import React, { useRef, useEffect, useState } from 'react';
import ImageManager from './ImageManager';
import DOMPurify from 'dompurify';

const SimpleEditor = ({ value, onChange }) => {
  const editorRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);
  const lastValueRef = useRef(value);

  // Initialize the editor content
  useEffect(() => {
    if (editorRef.current) {
      // Sanitize the initial value before rendering
      const sanitizedValue = value ? DOMPurify.sanitize(value) : '';
      // Render HTML content properly in the editor, ensuring left alignment
      editorRef.current.innerHTML = sanitizedValue || '<p style="text-align: left;">Start typing here...</p>';
      lastValueRef.current = value;
      
      // Position cursor at the start of the content
      setTimeout(() => {
        if (editorRef.current) {
          // Set selection to the start of the editor
          const range = document.createRange();
          const selection = window.getSelection();
          
          // Find the first text node to place the cursor
          if (editorRef.current.firstChild) {
            range.setStart(editorRef.current.firstChild, 0);
          } else {
            range.setStart(editorRef.current, 0);
          }
          range.collapse(true);
          selection.removeAllRanges();
          selection.addRange(range);
          editorRef.current.focus();
        }
      }, 0);
    }
  }, []);

  // Update the editor's content when the value prop changes from outside
  useEffect(() => {
    // Only update if the value is different from our last known value and editor is not focused
    if (value !== lastValueRef.current && !isFocused && editorRef.current) {
      // Sanitize the value before setting it
      const sanitizedValue = value ? DOMPurify.sanitize(value) : '';
      // Set innerHTML to render HTML properly in the editor
      editorRef.current.innerHTML = sanitizedValue || '<p>Start typing here...</p>';
      lastValueRef.current = value;
      
      // Position cursor after the loaded content
      setTimeout(() => {
        positionCursorAtEnd();
      }, 100);
    }
  }, [value, isFocused]);

  const handleInput = () => {
    const newHtml = editorRef.current?.innerHTML || '';
    lastValueRef.current = newHtml;
    onChange(newHtml);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  // Function to apply formatting
  const applyFormat = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current.focus();
    handleInput(); // Trigger input to update the state
  };

  // Function to change font family
  const changeFontFamily = (fontFamily) => {
    if (editorRef.current) {
      editorRef.current.style.fontFamily = fontFamily;
    }
  };

  // Function to change font size
  const changeFontSize = (fontSize) => {
    applyFormat('fontSize', fontSize);
  };

  // Function to change text color
  const changeTextColor = (color) => {
    applyFormat('foreColor', color);
  };

  // Function to position cursor after content
  const positionCursorAtEnd = () => {
    if (editorRef.current) {
      // Add a new paragraph at the end for new content
      const newParagraph = document.createElement('p');
      newParagraph.innerHTML = '<br>';
      editorRef.current.appendChild(newParagraph);
      
      // Set cursor to the new paragraph
      const range = document.createRange();
      const selection = window.getSelection();
      range.setStart(newParagraph, 0);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
      
      // Focus the editor
      editorRef.current.focus();
    }
  };

  // Function to download content as HTML file
  const downloadAsHtml = (content) => {
    // Create a Blob with the HTML content
    const blob = new Blob([content], { type: 'text/html' });
    
    // Create a URL for the Blob
    const url = URL.createObjectURL(blob);
    
    // Create a temporary anchor element to trigger the download
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.html'; // Default filename
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  };

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column' 
    }}>
      {/* Toolbar */}
      <div style={{ 
        padding: '0.75rem 1rem',
        backgroundColor: '#fff',
        borderBottom: '1px solid #e9ecef',
        display: 'flex', 
        alignItems: 'center', 
        flexWrap: 'wrap', 
        gap: '0.5rem',
        flexShrink: 0
      }}>
        <button 
          type="button" 
          onClick={() => applyFormat('bold')}
          style={{ padding: '0.25rem 0.5rem' }}
        >
          <strong>B</strong>
        </button>
        <button 
          type="button" 
          onClick={() => applyFormat('italic')}
          style={{ padding: '0.25rem 0.5rem' }}
        >
          <em>I</em>
        </button>
        <button 
          type="button" 
          onClick={() => applyFormat('underline')}
          style={{ padding: '0.25rem 0.5rem' }}
        >
          <u>U</u>
        </button>
        
        {/* Font selector */}
        <select 
          onChange={(e) => changeFontFamily(e.target.value)}
          style={{ padding: '0.25rem', marginLeft: '1rem' }}
          defaultValue="Arial, sans-serif"
        >
          <option value="Arial, sans-serif">Arial</option>
          <option value="Georgia, serif">Georgia</option>
          <option value="'Times New Roman', serif">Times New Roman</option>
          <option value="'Courier New', monospace">Courier New</option>
          <option value="Helvetica, sans-serif">Helvetica</option>
          <option value="Verdana, sans-serif">Verdana</option>
        </select>

        {/* Font size selector */}
        <select 
          onChange={(e) => changeFontSize(e.target.value)}
          style={{ padding: '0.25rem' }}
          defaultValue="3"
        >
          <option value="1">8pt</option>
          <option value="2">10pt</option>
          <option value="3">12pt</option>
          <option value="4">14pt</option>
          <option value="5">18pt</option>
          <option value="6">24pt</option>
          <option value="7">36pt</option>
        </select>

        {/* Color picker */}
        <input
          type="color"
          onChange={(e) => changeTextColor(e.target.value)}
          style={{ padding: '0.25rem', cursor: 'pointer' }}
          title="Text Color"
        />

        {/* Preset color buttons */}
        <button 
          type="button" 
          onClick={() => changeTextColor('black')}
          style={{ padding: '0.25rem 0.5rem', backgroundColor: 'black', color: 'white', border: '1px solid #ccc' }}
          title="Black"
        >
          A
        </button>
        <button 
          type="button" 
          onClick={() => changeTextColor('red')}
          style={{ padding: '0.25rem 0.5rem', backgroundColor: 'red', color: 'white', border: '1px solid #ccc' }}
          title="Red"
        >
          A
        </button>
        <button 
          type="button" 
          onClick={() => changeTextColor('blue')}
          style={{ padding: '0.25rem 0.5rem', backgroundColor: 'blue', color: 'white', border: '1px solid #ccc' }}
          title="Blue"
        >
          A
        </button>
        <button 
          type="button" 
          onClick={() => changeTextColor('green')}
          style={{ padding: '0.25rem 0.5rem', backgroundColor: 'green', color: 'white', border: '1px solid #ccc' }}
          title="Green"
        >
          A
        </button>

        {/* Text alignment buttons */}
        <button 
          type="button" 
          onClick={() => applyFormat('justifyLeft')}
          style={{ padding: '0.25rem 0.5rem', marginLeft: '1rem', border: '1px solid #ccc' }}
          title="Align Left"
        >
          ≡
        </button>
        <button 
          type="button" 
          onClick={() => applyFormat('justifyCenter')}
          style={{ padding: '0.25rem 0.5rem', border: '1px solid #ccc' }}
          title="Align Center"
        >
          ≡
        </button>
        <button 
          type="button" 
          onClick={() => applyFormat('justifyRight')}
          style={{ padding: '0.25rem 0.5rem', border: '1px solid #ccc' }}
          title="Align Right"
        >
          ≡
        </button>

        {/* Save Button */}
        <button 
          type="button" 
          onClick={() => {
            // Get the current content from the editor
            const content = editorRef.current?.innerHTML || '';
            // Trigger download
            downloadAsHtml(content);
          }}
          style={{ 
            padding: '0.25rem 0.5rem', 
            marginLeft: '1rem',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          title="Save as HTML file"
        >
          💾 Save
        </button>

        {/* Image Manager */}
        <ImageManager editorRef={editorRef} />
      </div>
      
      {/* Editor */}
      <div
        ref={editorRef}
        onInput={handleInput}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={{
          flex: 1,
          width: '100%',
          border: 'none',
          padding: '1rem',
          fontFamily: 'Arial, sans-serif',
          fontSize: '16px',
          lineHeight: '1.5',
          overflow: 'auto',
          outline: 'none',
          textAlign: 'left' // Ensure text is left-aligned by default
        }}
        contentEditable="true"
      />
    </div>
  );
};

export default SimpleEditor;
