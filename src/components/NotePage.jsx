import React, { useState } from 'react';
import SimpleEditor from './SimpleEditor';

const NotePage = () => {
  const [noteContent, setNoteContent] = useState(''); // Load this initially from your DB

  const handleEditorChange = (newHtml) => {
    setNoteContent(newHtml);
    // Here you would call your API to save 'newHtml' to the database
    // await saveNoteToDatabase(noteId, newHtml);
    console.log('Content to save:', newHtml);
  };

  return (
    <div>
      <SimpleEditor value={noteContent} onChange={handleEditorChange} />
    </div>
  );
};

export default NotePage;
