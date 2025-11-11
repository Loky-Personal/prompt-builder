import React from 'react'
import { X, Search, Clock, Loader2, Trash2 } from 'lucide-react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const HistoryPanel = ({ history, searchTerm, onSearchChange, onLoadPrompt, onClose, onRefresh }) => {
  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (window.confirm('Are you sure you want to delete this prompt?')) {
      try {
        await axios.delete(`${API_BASE}/api/prompts/${id}`)
        onRefresh()
      } catch (error) {
        console.error('Error deleting prompt:', error)
        alert('Error deleting prompt')
      }
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="bg-white border-2 border-gray-200 rounded-lg p-4 h-fit max-h-[calc(100vh-200px)] overflow-y-auto sticky top-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800">History</h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>
      </div>

      <div className="mb-4 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search prompts..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="space-y-3">
        {history.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No prompts found</p>
        ) : (
          history.map((prompt) => (
            <div
              key={prompt.id}
              onClick={() => onLoadPrompt(prompt)}
              className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors relative group"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock size={14} />
                  <span>{formatDate(prompt.created_at)}</span>
                </div>
                <button
                  onClick={(e) => handleDelete(prompt.id, e)}
                  className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              
              <div className="space-y-1">
                <div className="text-sm">
                  <span className="font-semibold text-blue-600">Role:</span>{' '}
                  <span className="text-gray-700 truncate block">{prompt.role || 'N/A'}</span>
                </div>
                <div className="text-sm">
                  <span className="font-semibold text-green-600">Task:</span>{' '}
                  <span className="text-gray-700 truncate block">{prompt.task || 'N/A'}</span>
                </div>
              </div>
              
              {prompt.keywords_used && prompt.keywords_used.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {prompt.keywords_used.slice(0, 5).map((keyword, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2 py-0.5 bg-gray-200 rounded-full text-gray-600"
                    >
                      {keyword}
                    </span>
                  ))}
                  {prompt.keywords_used.length > 5 && (
                    <span className="text-xs text-gray-500">+{prompt.keywords_used.length - 5}</span>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default HistoryPanel

