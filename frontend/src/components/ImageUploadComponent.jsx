import React, { useState } from 'react';
import { FiUploadCloud, FiX } from 'react-icons/fi';
import './ImageUploadComponent.css';

const ImageUploadComponent = ({ onFileSelect, maxSize = 5, imageType = 'banner' }) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    processFiles(files);
  };

  const handleChange = (e) => {
    const files = e.target.files;
    processFiles(files);
  };

  const processFiles = (files) => {
    if (files && files.length > 0) {
      const file = files[0];

      // Validate file size
      if (file.size > maxSize * 1024 * 1024) {
        setError(`File size must be less than ${maxSize}MB`);
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file');
        return;
      }

      setError('');
      setFileName(file.name);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
        onFileSelect(file, reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    setFileName('');
    setError('');
    onFileSelect(null, null);
  };

  return (
    <div className="image-upload-container">
      {!preview ? (
        <>
          <div
            className={`drag-drop-area ${dragActive ? 'active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <FiUploadCloud className="upload-icon" />
            <p className="upload-text">
              Drag and drop your {imageType} image here
            </p>
            <p className="upload-subtext">or click to select</p>
            <input
              type="file"
              onChange={handleChange}
              accept="image/*"
              className="file-input"
            />
            <p className="size-info">Max file size: {maxSize}MB</p>
          </div>
          {error && <div className="error-message">{error}</div>}
        </>
      ) : (
        <div className="preview-container">
          <img src={preview} alt="Preview" className="preview-image" />
          <div className="preview-info">
            <p className="file-name">{fileName}</p>
            <button onClick={handleRemove} className="remove-btn">
              <FiX /> Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploadComponent;
