import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, File } from 'lucide-react'

const PromptSection = ({
  section,
  value,
  keywords,
  previousEntries,
  onInputChange,
  onKeywordClick,
  onFileUpload,
  uploadedFiles
}) => {
  const [showKeywords, setShowKeywords] = useState(false)
  const [showPrevious, setShowPrevious] = useState(false)

  const onDrop = useCallback((acceptedFiles) => {
    onFileUpload(acceptedFiles)
  }, [onFileUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    },
    multiple: true
  })

  const handlePreviousClick = (entry) => {
    onInputChange(entry)
    setShowPrevious(false)
  }

  // Section color mapping
  const sectionColors = {
    ROLE: 'bg-blue-50 border-blue-200',
    TASK: 'bg-green-50 border-green-200',
    INPUT: 'bg-yellow-50 border-yellow-200',
    'OUTPUT FORMAT': 'bg-red-50 border-red-200',
    'TONE/STYLE': 'bg-purple-50 border-purple-200'
  }

  const keywordColors = {
    ROLE: 'bg-blue-100 hover:bg-blue-200 text-blue-800',
    TASK: 'bg-green-100 hover:bg-green-200 text-green-800',
    INPUT: 'bg-yellow-100 hover:bg-yellow-200 text-yellow-800',
    'OUTPUT FORMAT': 'bg-red-100 hover:bg-red-200 text-red-800',
    'TONE/STYLE': 'bg-purple-100 hover:bg-purple-200 text-purple-800'
  }

  return (
    <div className={`border-2 rounded-lg p-6 ${sectionColors[section.id] || 'bg-gray-50 border-gray-200'}`}>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{section.label}</h2>
          <p className="text-sm text-gray-600">{section.purpose}</p>
        </div>
      </div>

      <textarea
        value={value}
        onChange={(e) => onInputChange(e.target.value)}
        placeholder={section.placeholder}
        className="w-full h-32 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y mb-4"
      />

      {/* Previous entries autocomplete */}
      {previousEntries.length > 0 && (
        <div className="mb-4">
          <button
            onClick={() => setShowPrevious(!showPrevious)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            {showPrevious ? 'Hide' : 'Show'} previous entries ({previousEntries.length})
          </button>
          {showPrevious && (
            <div className="mt-2 flex flex-wrap gap-2">
              {previousEntries.slice(0, 10).map((entry, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePreviousClick(entry)}
                  className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded cursor-pointer truncate max-w-xs"
                  title={entry}
                >
                  {entry.substring(0, 30)}...
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* File upload area */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-md p-4 mb-4 cursor-pointer transition-colors ${
          isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex items-center justify-center gap-2 text-gray-600">
          <Upload size={20} />
          <span className="text-sm">
            {isDragActive ? 'Drop files here' : 'Drag & drop PDFs or images here, or click to select'}
          </span>
        </div>
      </div>

      {/* Uploaded files list */}
      {uploadedFiles.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {uploadedFiles.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 px-3 py-1 bg-gray-200 rounded-full text-sm"
            >
              <File size={16} />
              <span className="truncate max-w-xs">{file.filename}</span>
            </div>
          ))}
        </div>
      )}

      {/* Keyword suggestions */}
      <div className="mb-2">
        <button
          onClick={() => setShowKeywords(!showKeywords)}
          className="text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          {showKeywords ? 'Hide' : 'Show'} keyword suggestions ({keywords.length})
        </button>
      </div>

      {showKeywords && (
        <div className="flex flex-wrap gap-2 mb-4">
          {keywords.map((keyword, idx) => (
            <button
              key={idx}
              onClick={() => onKeywordClick(keyword)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors cursor-pointer ${keywordColors[section.id] || 'bg-gray-100 hover:bg-gray-200'}`}
            >
              {keyword}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default PromptSection

