import { useState } from 'react'
import SimpleEditor from './components/SimpleEditor'
import DOMPurify from 'dompurify'
import './App.css'

function App() {
  const [editorContent, setEditorContent] = useState('')

  const testHtml = () => {
    const sampleHtml = `<h1 style="color: red;">Sample HTML Document</h1>
<p style="color: blue; font-family: Georgia;">This is a <strong>bold</strong> paragraph with <em>italic</em> text.</p>
<p style="color: green; font-size: 18px;">This paragraph has custom styling with <u>underlined text</u>.</p>
<ul>
  <li style="color: purple;">Purple list item</li>
  <li style="color: orange;">Orange list item</li>
</ul>
<div style="background-color: #f0f0f0; padding: 10px; border-radius: 5px;">
  <p style="color: #333;">This is a styled div with background color.</p>
</div>`
    setEditorContent(editorContent + sampleHtml)
  }

  const [currentFileName, setCurrentFileName] = useState('Untitled Document');

  const handleImportHtml = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.html'
    input.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0]
      if (file) {
        // Update the file name
        setCurrentFileName(file.name);
        
        const reader = new FileReader()
        reader.onload = (event) => {
          const result = (event.target as FileReader)?.result
          if (typeof result === 'string') {
            // Parse the HTML and extract only the body content
            const parser = new DOMParser();
            const doc = parser.parseFromString(result, 'text/html');
            const bodyContent = doc.body.innerHTML;
            
            // Sanitize the imported content
            const sanitizedContent = DOMPurify.sanitize(bodyContent);
            setEditorContent(editorContent + sanitizedContent)
          }
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      margin: 0,
      padding: 0
    }}>
      {/* Top bar with title and buttons */}
      <div style={{ 
        backgroundColor: '#f8f9fa',
        borderBottom: '1px solid #e9ecef',
        padding: '1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        flexShrink: 0
      }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#333' }}>Simple Editor v1.0.6</h1>
        
        <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
          <button 
            onClick={handleImportHtml}
            style={{ 
              padding: '0.5rem 1rem', 
              backgroundColor: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            Import HTML File
          </button>
          <button 
            onClick={testHtml}
            style={{ 
              padding: '0.5rem 1rem', 
              backgroundColor: '#28a745', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            Load Test HTML
          </button>
        </div>
      </div>
      
      {/* Editor takes remaining space */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        <SimpleEditor 
          value={editorContent} 
          onChange={setEditorContent} 
          currentFileName={currentFileName}
          onFileNameChange={setCurrentFileName}
        />
      </div>
    </div>
  )
}

export default App
