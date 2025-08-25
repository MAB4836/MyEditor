import React, { useState, useEffect, useRef } from 'react';

const ImageManager = ({ editorRef }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const currentImageRef = useRef(null);
  const isResizingRef = useRef(false);
  const resizeDataRef = useRef({ startX: 0, startY: 0, startWidth: 0, startHeight: 0 });

  // Handle image insertion
  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target.result;
          insertImageAtCursor(base64);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  // Insert image at current cursor position
  const insertImageAtCursor = (src) => {
    if (editorRef.current) {
      const imgTag = `<img src="${src}" style="height: auto; cursor: pointer;" class="editor-image" />`;
      document.execCommand('insertHTML', false, imgTag);
      editorRef.current.focus();
    }
  };

  // Handle image click for selection
  const handleImageClick = (img) => {
    // Remove previous selection
    document.querySelectorAll('.image-selected').forEach(el => {
      el.classList.remove('image-selected');
      el.style.outline = 'none';
    });
    
    // Select new image
    setSelectedImage(img);
    currentImageRef.current = img;
    img.classList.add('image-selected');
    img.style.outline = '2px solid #007bff';
    addResizeHandles(img);
  };

  // Add resize handles to selected image
  const addResizeHandles = (img) => {
    // Remove existing handles
    document.querySelectorAll('.resize-handle').forEach(handle => handle.remove());
    
    const imgRect = img.getBoundingClientRect();
    const handle = document.createElement('div');
    handle.className = 'resize-handle';
    handle.style.cssText = `
      position: absolute;
      width: 12px;
      height: 12px;
      background: #007bff;
      border: 2px solid white;
      border-radius: 50%;
      cursor: nw-resize;
      z-index: 1001;
      left: ${imgRect.right - 6}px;
      top: ${imgRect.bottom - 6}px;
    `;
    
    handle.addEventListener('mousedown', startResize);
    document.body.appendChild(handle);
  };

  // Start resize operation
  const startResize = (e) => {
    e.preventDefault();
    const img = currentImageRef.current;
    if (!img) return;

    isResizingRef.current = true;
    resizeDataRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startWidth: img.offsetWidth,
      startHeight: img.offsetHeight
    };
    
    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
  };

  // Perform resize
  const doResize = (e) => {
    if (!isResizingRef.current || !currentImageRef.current) return;
    
    const img = currentImageRef.current;
    const deltaX = e.clientX - resizeDataRef.current.startX;
    const newWidth = Math.max(50, resizeDataRef.current.startWidth + deltaX);
    
    // Maintain aspect ratio
    const aspectRatio = resizeDataRef.current.startHeight / resizeDataRef.current.startWidth;
    const newHeight = newWidth * aspectRatio;
    
    img.style.width = newWidth + 'px';
    img.style.height = newHeight + 'px';
    
    // Update handle position
    const handle = document.querySelector('.resize-handle');
    if (handle) {
      const imgRect = img.getBoundingClientRect();
      handle.style.left = (imgRect.right - 6) + 'px';
      handle.style.top = (imgRect.bottom - 6) + 'px';
    }
  };

  // Stop resize operation
  const stopResize = () => {
    isResizingRef.current = false;
    document.removeEventListener('mousemove', doResize);
    document.removeEventListener('mouseup', stopResize);
  };

  // Remove selection and handles
  const clearSelection = () => {
    document.querySelectorAll('.image-selected').forEach(el => {
      el.classList.remove('image-selected');
      el.style.outline = 'none';
    });
    document.querySelectorAll('.resize-handle').forEach(handle => handle.remove());
    setSelectedImage(null);
    currentImageRef.current = null;
  };

  // Set up global image click handler
  useEffect(() => {
    const handleClick = (e) => {
      if (e.target.classList.contains('editor-image')) {
        handleImageClick(e.target);
      } else if (!e.target.classList.contains('resize-handle')) {
        clearSelection();
      }
    };

    document.addEventListener('click', handleClick);
    
    return () => {
      document.removeEventListener('click', handleClick);
      clearSelection();
    };
  }, []);

  return (
    <div>
      {/* Insert Image Button */}
      <button
        onClick={handleImageUpload}
        style={{
          padding: '0.25rem 0.5rem',
          backgroundColor: '#17a2b8',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          marginLeft: '1rem'
        }}
        title="Insert Image"
      >
        📷 Image
      </button>
    </div>
  );
};

export default ImageManager;