import { useRef, useEffect, useState } from 'react';
import ImageManager from './ImageManager';
import DOMPurify from 'dompurify';

interface SimpleEditorProps {
  value: string;
  onChange: (newHtml: string) => void;
  currentFileName?: string;
  onFileNameChange?: (fileName: string) => void;
}

const SimpleEditor = ({ value, onChange, currentFileName, onFileNameChange }: SimpleEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const lastValueRef = useRef(value);
  const [fileName, setFileName] = useState(currentFileName || 'Untitled Document');
  
  // Update internal fileName when currentFileName prop changes
  useEffect(() => {
    if (currentFileName) {
      console.log('currentFileName prop changed to:', currentFileName);
      setFileName(currentFileName);
    }
  }, [currentFileName]);

  // Log when fileName state changes
  useEffect(() => {
    console.log('fileName state updated to:', fileName);
  }, [fileName]);

  // Initialize the editor content
  useEffect(() => {
    if (editorRef.current) {
      // Only show placeholder if value is empty
      if (!value) {
        // Create a placeholder that will be cleared on first input
        editorRef.current.innerHTML = '<p style="text-align: left; color: #6c757d; font-style: italic;">Start typing here...</p>';
      } else {
        // Sanitize the initial value before rendering
        const sanitizedValue = DOMPurify.sanitize(value);
        editorRef.current.innerHTML = sanitizedValue;
      }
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
          if (selection) {
            selection.removeAllRanges();
            selection.addRange(range);
          }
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
    
    // Remove the placeholder text if it's present and user starts typing
    if (editorRef.current && 
        (editorRef.current.innerHTML === '<p style="text-align: left; color: #6c757d; font-style: italic;">Start typing here...</p>' ||
         editorRef.current.innerHTML === '<p style="text-align: left;">Start typing here...</p>')) {
      editorRef.current.innerHTML = '';
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  // Function to apply formatting
  const applyFormat = (command: string, value: string | null = null) => {
    document.execCommand(command, false, value || undefined);
    editorRef.current?.focus();
    handleInput(); // Trigger input to update the state
  };

  // Function to change font family
  const changeFontFamily = (fontFamily: string) => {
    if (editorRef.current) {
      editorRef.current.style.fontFamily = fontFamily;
      editorRef.current.focus();
      handleInput();
    }
  };

  // Function to change font size
  const changeFontSize = (fontSize: string) => {
    applyFormat('fontSize', fontSize);
  };

  // Function to change text color
  const changeTextColor = (color: string) => {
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
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
      
      // Focus the editor
      editorRef.current.focus();
    }
  };

  // Function to download content as HTML file
  const downloadAsHtml = async (content: string, saveAsNew: boolean = false) => {
    console.log('downloadAsHtml called with saveAsNew:', saveAsNew, 'current fileName:', fileName);
    
    let downloadFileName = fileName;
    
    // If saving as new or file is untitled, ask for a file name
    if (saveAsNew || fileName === 'Untitled Document') {
      const userFileName = prompt('Enter file name:', 'document.html');
      if (userFileName === null) {
        // User cancelled the prompt
        return;
      }
      downloadFileName = userFileName || 'document.html';
      
      // Update the file name display
      setFileName(downloadFileName);
      console.log('setFileName called with:', downloadFileName);
      
      // Notify parent component of the file name change
      if (onFileNameChange) {
        console.log('Calling onFileNameChange with:', downloadFileName);
        onFileNameChange(downloadFileName);
      }
    }
    
    // Create a Blob with the HTML content
    const blob = new Blob([content], { type: 'text/html' });
    
    // Create a URL for the Blob
    const url = URL.createObjectURL(blob);
    
    // Create a temporary anchor element to trigger the download
    const a = document.createElement('a');
    a.href = url;
    a.download = downloadFileName;
    console.log('Saving with filename:', downloadFileName);
    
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

        {/* Heading selector */}
        <select 
          onChange={(e) => applyFormat('formatBlock', e.target.value)}
          style={{ padding: '0.25rem', marginLeft: '1rem' }}
          defaultValue="p"
        >
          <option value="p">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
          <option value="h5">Heading 5</option>
          <option value="h6">Heading 6</option>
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
            // Trigger download with current file name
            downloadAsHtml(content, false);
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
          title="Save HTML file"
        >
          💾 Save
        </button>

        {/* Save As Button */}
        <button 
          type="button" 
          onClick={() => {
            // Get the current content from the editor
            const content = editorRef.current?.innerHTML || '';
            // Always use default filename for Save As
            downloadAsHtml(content, true);
          }}
          style={{ 
            padding: '0.25rem 0.5rem', 
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          title="Save as new HTML file"
        >
          💾 Save As
        </button>

        {/* File name display */}
        <span 
          key={fileName} // Force re-render when fileName changes
          style={{ 
            marginLeft: '1rem',
            padding: '0.25rem 0.5rem',
            backgroundColor: '#f8f9fa',
            border: '1px solid #dee2e6',
            borderRadius: '4px',
            fontSize: '0.9rem',
            color: '#495057'
          }}
        >
          📄 {fileName.endsWith('.html') ? fileName : `${fileName}.html`}
        </span>

        {/* Open File Button */}
        <button 
          type="button" 
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.html,.txt';
            input.onchange = (e) => {
              const target = e.target as HTMLInputElement;
              const file = target.files?.[0];
              if (file) {
                // Update the file name display
                setFileName(file.name);
                
                const reader = new FileReader();
                reader.onload = (event) => {
                  const result = (event.target as FileReader)?.result;
                  if (typeof result === 'string') {
                    // Parse the HTML and extract only the body content
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(result, 'text/html');
                    const bodyContent = doc.body.innerHTML;
                    
                    // Sanitize the imported content
                    const sanitizedContent = DOMPurify.sanitize(bodyContent);
                    
                    // Set the editor content
                    if (editorRef.current) {
                      editorRef.current.innerHTML = sanitizedContent;
                      handleInput();
                    }
                  }
                };
                reader.readAsText(file);
              }
            };
            input.click();
          }}
          style={{ 
            padding: '0.25rem 0.5rem', 
            marginLeft: '1rem',
            backgroundColor: '#17a2b8',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
          title="Open HTML file"
        >
          📂 Open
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
