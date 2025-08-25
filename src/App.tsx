import { useState } from 'react'
import SimpleEditor from './components/SimpleEditor'
import HtmlRenderer from './components/HtmlRenderer'
import './App.css'

function App() {
  const [editorContent, setEditorContent] = useState('')

  const handleImportHtml = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.html'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (event) => {
          setEditorContent(editorContent + event.target.result)
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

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
        <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#333' }}>Simple Editor</h1>
        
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
        />
      </div>
    </div>
  )
}

export default App
