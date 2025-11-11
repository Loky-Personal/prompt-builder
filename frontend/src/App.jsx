import React, { useState, useEffect } from 'react'
import PromptSection from './components/PromptSection'
import HistoryPanel from './components/HistoryPanel'
import PreviewModal from './components/PreviewModal'
import { Save, History, X } from 'lucide-react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Keyword lists for each section
const KEYWORDS = {
  ROLE: [
    'expert', 'specialist', 'consultant', 'strategist', 'researcher', 'coach', 'mentor', 
    'analyst', 'critic', 'editor', 'engineer', 'developer', 'architect', 'historian', 
    'storyteller', 'teacher', 'data scientist', 'philosopher', 'psychologist', 'copywriter', 
    'SEO expert', 'marketing guru', 'UX designer', 'policy advisor', 'content creator', 
    'AI trainer', 'academic', 'investigator', 'project manager', 'inventor', 'designer', 
    'entrepreneur', 'scientist', 'technologist', 'financial analyst', 'prompt engineer', 
    'linguist', 'ethicist', 'educator', 'social scientist', 'creative director', 'filmmaker', 
    'novelist', 'blogger', 'speechwriter', 'technical writer', 'research fellow', 'media producer'
  ],
  TASK: [
    'analyze', 'compare', 'summarize', 'critique', 'evaluate', 'generate', 'rewrite', 
    'translate', 'draft', 'compose', 'classify', 'organize', 'interpret', 'diagnose', 
    'visualize', 'explain', 'brainstorm', 'outline', 'review', 'simulate', 'design', 
    'ideate', 'prototype', 'improve', 'optimize', 'extract', 'categorize', 'prioritize', 
    'synthesize', 'expand', 'condense', 'validate', 'predict', 'recommend', 'audit', 
    'edit', 'plan', 'structure', 'reason', 'test', 'transform', 'document', 'model', 
    'exemplify', 'estimate', 'map', 'simulate', 'teach'
  ],
  INPUT: [
    'article', 'dataset', 'PDF', 'prompt', 'transcript', 'interview', 'text', 'notes', 
    'code snippet', 'API', 'research paper', 'requirements', 'use case', 'scenario', 
    'problem statement', 'design brief', 'data log', 'survey', 'user story', 'conversation', 
    'documentation', 'table', 'diagram', 'case study', 'source', 'input context', 'draft', 
    'model output', 'instruction', 'report', 'knowledge base', 'raw text', 'hypothesis', 
    'experiment', 'input file', 'reference', 'link', 'example', 'manual', 'tutorial', 
    'training data', 'sample', 'evidence', 'script'
  ],
  'OUTPUT FORMAT': [
    'list', 'table', 'JSON', 'YAML', 'CSV', 'markdown', 'report', 'essay', 'brief', 
    'slide', 'summary', 'blueprint', 'workflow', 'API response', 'plan', 'outline', 
    'code', 'function', 'diagram', 'map', 'matrix', 'prompt', 'framework', 'template', 
    'instruction', 'step-by-step', 'infographic', 'storyboard', 'timeline', 'dataset', 
    'HTML', 'notebook', 'checklist', 'FAQ', 'guide', 'comparison', 'policy', 'narrative', 
    'proposal', 'script', 'whitepaper', 'article', 'schema', 'flowchart', 'design doc', 
    'email draft', 'press release'
  ],
  'TONE/STYLE': [
    'academic', 'casual', 'persuasive', 'objective', 'enthusiastic', 'friendly', 
    'professional', 'authoritative', 'neutral', 'humorous', 'empathetic', 'technical', 
    'creative', 'analytical', 'formal', 'informal', 'storytelling', 'motivational', 
    'educational', 'inspirational', 'directive', 'critical', 'playful', 'concise', 
    'expansive', 'balanced', 'reflective', 'journalistic', 'marketing', 'policy', 
    'scientific', 'instructional', 'philosophical', 'strategic', 'plain language', 
    'grade-level', 'PhD-level', 'executive', 'visual', 'conversational', 'narrative', 
    'socratic', 'thought-provoking', 'analytical', 'assertive', 'warm'
  ]
}

// Section configurations
const SECTIONS = [
  {
    id: 'ROLE',
    label: 'ROLE',
    purpose: 'Define persona, authority, or expertise',
    placeholder: 'e.g., You are an expert data scientist with 10 years of experience...'
  },
  {
    id: 'TASK',
    label: 'TASK',
    purpose: 'Define the core action or objective',
    placeholder: 'e.g., Analyze the following dataset and provide insights...'
  },
  {
    id: 'INPUT',
    label: 'INPUT',
    purpose: 'Provide the data or subject matter',
    placeholder: 'e.g., [Your data, text, or reference material here]'
  },
  {
    id: 'OUTPUT FORMAT',
    label: 'OUTPUT FORMAT',
    purpose: 'Specify structure and type of the result',
    placeholder: 'e.g., Provide a structured JSON response with the following fields...'
  },
  {
    id: 'TONE/STYLE',
    label: 'TONE/STYLE',
    purpose: 'Specify the voice, emotion, or attitude',
    placeholder: 'e.g., Write in a professional, yet approachable tone...'
  }
]

function App() {
  const [promptData, setPromptData] = useState({
    ROLE: '',
    TASK: '',
    INPUT: '',
    'OUTPUT FORMAT': '',
    'TONE/STYLE': ''
  })
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [keywordsUsed, setKeywordsUsed] = useState({
    ROLE: [],
    TASK: [],
    INPUT: [],
    'OUTPUT FORMAT': [],
    'TONE/STYLE': []
  })
  const [previousEntries, setPreviousEntries] = useState({
    ROLE: [],
    TASK: [],
    INPUT: [],
    'OUTPUT FORMAT': [],
    'TONE/STYLE': []
  })
  const [showHistory, setShowHistory] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [history, setHistory] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  // Load history on mount
  useEffect(() => {
    loadHistory()
  }, [searchTerm])

  const loadHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/prompts`, {
        params: searchTerm ? { search: searchTerm } : {}
      })
      setHistory(response.data)
      
      // Extract unique previous entries for autocomplete
      const entries = {
        ROLE: [],
        TASK: [],
        INPUT: [],
        'OUTPUT FORMAT': [],
        'TONE/STYLE': []
      }
      response.data.forEach(prompt => {
        if (prompt.role && !entries.ROLE.includes(prompt.role)) entries.ROLE.push(prompt.role)
        if (prompt.task && !entries.TASK.includes(prompt.task)) entries.TASK.push(prompt.task)
        if (prompt.input_text && !entries.INPUT.includes(prompt.input_text)) entries.INPUT.push(prompt.input_text)
        if (prompt.output_format && !entries['OUTPUT FORMAT'].includes(prompt.output_format)) entries['OUTPUT FORMAT'].push(prompt.output_format)
        if (prompt.tone && !entries['TONE/STYLE'].includes(prompt.tone)) entries['TONE/STYLE'].push(prompt.tone)
      })
      setPreviousEntries(entries)
    } catch (error) {
      console.error('Error loading history:', error)
    }
  }

  const handleInputChange = (sectionId, value) => {
    setPromptData(prev => ({
      ...prev,
      [sectionId]: value
    }))
  }

  const handleKeywordClick = (sectionId, keyword) => {
    const currentValue = promptData[sectionId]
    const keywordText = `keyword:${keyword}`
    const newValue = currentValue ? `${currentValue}\n${keywordText}` : keywordText
    handleInputChange(sectionId, newValue)
    
    // Track keyword usage
    setKeywordsUsed(prev => ({
      ...prev,
      [sectionId]: [...(prev[sectionId] || []), keyword].filter((v, i, a) => a.indexOf(v) === i)
    }))
  }

  const handleFileUpload = async (files) => {
    const uploadPromises = Array.from(files).map(async (file) => {
      const formData = new FormData()
      formData.append('file', file)
      try {
        const response = await axios.post(`${API_BASE}/api/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        return response.data
      } catch (error) {
        console.error('Error uploading file:', error)
        return null
      }
    })
    
    const results = await Promise.all(uploadPromises)
    const successfulUploads = results.filter(r => r !== null)
    setUploadedFiles(prev => [...prev, ...successfulUploads])
    
    // Add file references to INPUT section
    const fileTexts = successfulUploads.map(f => `[Uploaded: ${f.filename}]`).join('\n')
    handleInputChange('INPUT', promptData.INPUT ? `${promptData.INPUT}\n${fileTexts}` : fileTexts)
  }

  const handleSubmit = async () => {
    try {
      const promptPayload = {
        role: promptData.ROLE,
        task: promptData.TASK,
        input_text: promptData.INPUT,
        output_format: promptData['OUTPUT FORMAT'],
        tone: promptData['TONE/STYLE'],
        keywords_used: Object.values(keywordsUsed).flat(),
        uploaded_files: uploadedFiles.map(f => f.path)
      }
      
      await axios.post(`${API_BASE}/api/prompts`, promptPayload)
      
      // Reset form
      setPromptData({
        ROLE: '',
        TASK: '',
        INPUT: '',
        'OUTPUT FORMAT': '',
        'TONE/STYLE': ''
      })
      setUploadedFiles([])
      setKeywordsUsed({
        ROLE: [],
        TASK: [],
        INPUT: [],
        'OUTPUT FORMAT': [],
        'TONE/STYLE': []
      })
      
      // Reload history
      loadHistory()
      
      alert('Prompt saved successfully!')
    } catch (error) {
      console.error('Error saving prompt:', error)
      alert('Error saving prompt. Please try again.')
    }
  }

  const handleLoadPrompt = (prompt) => {
    setPromptData({
      ROLE: prompt.role || '',
      TASK: prompt.task || '',
      INPUT: prompt.input_text || '',
      'OUTPUT FORMAT': prompt.output_format || '',
      'TONE/STYLE': prompt.tone || ''
    })
    setUploadedFiles(prompt.uploaded_files?.map(f => ({ path: f })) || [])
    setKeywordsUsed({
      ROLE: prompt.keywords_used || [],
      TASK: [],
      INPUT: [],
      'OUTPUT FORMAT': [],
      'TONE/STYLE': []
    })
    setShowHistory(false)
  }

  const handlePreview = () => {
    setShowPreview(true)
  }

  const getCombinedJSON = () => {
    return {
      ROLE: promptData.ROLE,
      TASK: promptData.TASK,
      INPUT: promptData.INPUT,
      'OUTPUT FORMAT': promptData['OUTPUT FORMAT'],
      'TONE/STYLE': promptData['TONE/STYLE'],
      keywords_used: Object.values(keywordsUsed).flat(),
      uploaded_files: uploadedFiles.map(f => f.path),
      timestamp: new Date().toISOString()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Prompt Builder</h1>
          <p className="text-gray-600">Design high-quality AI prompts with structured inputs</p>
        </header>

        <div className="flex gap-4 mb-6">
          <button
            onClick={handlePreview}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Preview JSON
          </button>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
          >
            <History size={20} />
            History
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 ml-auto"
          >
            <Save size={20} />
            Save Prompt
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {SECTIONS.map((section) => (
              <PromptSection
                key={section.id}
                section={section}
                value={promptData[section.id]}
                keywords={KEYWORDS[section.id]}
                previousEntries={previousEntries[section.id]}
                onInputChange={(value) => handleInputChange(section.id, value)}
                onKeywordClick={(keyword) => handleKeywordClick(section.id, keyword)}
                onFileUpload={handleFileUpload}
                uploadedFiles={uploadedFiles}
              />
            ))}
          </div>

          {showHistory && (
            <div className="lg:col-span-1">
              <HistoryPanel
                history={history}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                onLoadPrompt={handleLoadPrompt}
                onClose={() => setShowHistory(false)}
                onRefresh={loadHistory}
              />
            </div>
          )}
        </div>
      </div>

      {showPreview && (
        <PreviewModal
          jsonData={getCombinedJSON()}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  )
}

export default App

