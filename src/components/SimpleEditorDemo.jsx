import React, { useState } from 'react';
import SimpleEditor from './SimpleEditor';

const SimpleEditorDemo = () => {
  // State to hold the editor's content
  const [editorContent, setEditorContent] = useState('');

  // Function to handle changes from the editor
  const handleEditorChange = (newHtml) => {
    setEditorContent(newHtml);
  };

  // Function to simulate saving to a database
  const handleSave = () => {
    console.log('Saving content to DB:', editorContent);
    // In your real app, this would be an API call to your backend
    // await saveNoteToDatabase(noteId, editorContent);
    alert('Content saved (check console for output)!');
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Simple Editor Demo</h1>
      <p>Type in the editor below. The raw HTML output will be shown underneath.</p>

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
      <button
        onClick={handleSave}
        style={{
          marginTop: '1rem',
          padding: '0.5rem 1rem',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Save Content
      </button>
    </div>
  );
};

export default SimpleEditorDemo;
