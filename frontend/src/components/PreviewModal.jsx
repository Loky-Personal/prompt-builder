import React, { useState } from 'react'
import { X, Copy, Check } from 'lucide-react'

const PreviewModal = ({ jsonData, onClose }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(jsonData, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">Preview JSON Output</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>
        </div>
        
        <div className="p-4 overflow-y-auto flex-1 bg-gray-50">
          <pre className="bg-white p-4 rounded-lg border border-gray-200 overflow-x-auto">
            <code className="text-sm text-gray-800">
              {JSON.stringify(jsonData, null, 2)}
            </code>
          </pre>
        </div>
      </div>
    </div>
  )
}

export default PreviewModal

