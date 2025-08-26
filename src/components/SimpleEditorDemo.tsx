import { useState, useCallback, useRef, useEffect } from 'react';
import SimpleEditor from './SimpleEditor';
import DOMPurify from 'dompurify';

const SimpleEditorDemo = () => {
  // State to hold the editor's content
  const [editorContent, setEditorContent] = useState(() => {
    // Load initial content from localStorage if available
    const savedContent = localStorage.getItem('editorContent');
    return savedContent || '';
  });
  // Track last save time
  const [lastSaveTime, setLastSaveTime] = useState<Date | null>(null);
  // Use a ref to track the latest content for auto-saving
  const latestContentRef = useRef('');
  // Track if we're currently saving
  const isSavingRef = useRef(false);
  
  // Initialize the latestContentRef with the initial content
  useEffect(() => {
    latestContentRef.current = editorContent;
  }, []);

  // Function to handle changes from the editor
  const handleEditorChange = useCallback((newHtml: string) => {
    setEditorContent(newHtml);
    latestContentRef.current = newHtml;
    
    // Trigger auto-save
    autoSaveContent(newHtml);
  }, []);

  // Auto-save function (debounced to prevent too many saves)
  const autoSaveTimeoutRef = useRef<number | null>(null);
  const autoSaveContent = useCallback((content: string) => {
    // Clear any existing timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }
    
    // Set a new timeout to save after 2 seconds of inactivity
    autoSaveTimeoutRef.current = window.setTimeout(() => {
      performSave(content, true);
    }, 2000);
  }, []);

  // Manual save function
  const handleManualSave = useCallback(() => {
    // Clear auto-save timeout to prevent conflicts
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }
    performSave(latestContentRef.current, false);
  }, []);

  // Perform the actual save operation
  const performSave = useCallback(async (content: string, isAutoSave: boolean) => {
    // Prevent multiple simultaneous saves
    if (isSavingRef.current) return;
    
    isSavingRef.current = true;
    try {
      // Sanitize content before saving
      const sanitizedContent = DOMPurify.sanitize(content);
      console.log(`${isAutoSave ? 'Auto-' : ''}Saving content:`, sanitizedContent);
      
      // Save to localStorage
      localStorage.setItem('editorContent', sanitizedContent);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setLastSaveTime(new Date());
      if (!isAutoSave) {
        alert('Content saved successfully to localStorage!');
      }
    } catch (error) {
      console.error('Error saving content:', error);
      if (!isAutoSave) {
        alert('Failed to save content. Please try again.');
      }
    } finally {
      isSavingRef.current = false;
    }
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Simple Editor Demo</h1>
      <p>Type in the editor below. The raw HTML output will be shown underneath.</p>
      
      {/* Save status */}
      {lastSaveTime && (
        <div style={{ 
          marginBottom: '1rem', 
          padding: '0.5rem', 
          backgroundColor: '#d4edda', 
          color: '#155724',
          borderRadius: '4px',
          border: '1px solid #c3e6cb'
        }}>
          Last saved: {lastSaveTime?.toLocaleTimeString()}
        </div>
      )}

      {/* The Editor Component */}
      <SimpleEditor
        value={editorContent}
        onChange={handleEditorChange}
      />

      {/* Display the raw HTML for debugging */}
      <div style={{ marginTop: '2rem' }}>
        <h3>Raw HTML Output:</h3>
        <pre style={{
          backgroundColor: '#f4f4f4',
          padding: '1rem',
          borderRadius: '4px',
          overflowX: 'auto',
          border: '1px solid #ddd'
        }}>
          {editorContent}
        </pre>
      </div>

      {/* Save Button */}
      <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <button
          onClick={handleManualSave}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: 'bold'
          }}
        >
          💾 Save Content
        </button>
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to clear the editor content?')) {
              setEditorContent('');
              latestContentRef.current = '';
              localStorage.removeItem('editorContent');
              setLastSaveTime(null);
            }
          }}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          🗑️ Clear
        </button>
        <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
          Content auto-saves 2 seconds after typing stops
        </div>
      </div>
    </div>
  );
};

export default SimpleEditorDemo;
