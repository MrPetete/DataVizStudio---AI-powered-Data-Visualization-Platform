import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { MessageSquare, Send, Sparkles } from 'lucide-react'

export default function ChatQuery() {
  const [datasets, setDatasets] = useState<any[]>([])
  const [selectedFileId, setSelectedFileId] = useState<string>('')
  const [query, setQuery] = useState('')
  const [messages, setMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    loadDatasets()
  }, [])
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])
  
  useEffect(() => {
    if (selectedFileId) {
      loadSuggestions()
    }
  }, [selectedFileId])
  
  const loadDatasets = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/data/list')
      setDatasets(response.data)
      if (response.data.length > 0 && !selectedFileId) {
        setSelectedFileId(response.data[0].file_id)
        addSystemMessage('Welcome! Select a dataset and start asking questions about your data.')
      }
    } catch (err) {
      console.error('Failed to load datasets')
    }
  }
  
  const loadSuggestions = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/chat/suggestions/${selectedFileId}`)
      setSuggestions(response.data.suggestions)
    } catch (err) {
      console.error('Failed to load suggestions')
    }
  }
  
  const addSystemMessage = (text: string) => {
    setMessages(prev => [...prev, { type: 'system', text, timestamp: new Date() }])
  }
  
  const sendMessage = async (queryText: string) => {
    if (!queryText.trim() || !selectedFileId) return
    
    const userMessage = { type: 'user', text: queryText, timestamp: new Date() }
    setMessages(prev => [...prev, userMessage])
    setQuery('')
    setLoading(true)
    
    try {
      const response = await axios.post('http://localhost:8000/api/chat/query', {
        file_id: selectedFileId,
        query: queryText,
      })
      
      const botMessage = {
        type: 'bot',
        text: response.data.answer,
        chartType: response.data.chart_type,
        chartData: response.data.chart_data,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, botMessage])
    } catch (err: any) {
      const errorMessage = {
        type: 'error',
        text: err.response?.data?.detail || 'Failed to process query',
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(query)
    }
  }
  
  return (
    <div className="p-8 h-screen flex flex-col">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Ask Your Data</h1>
          <p className="text-gray-600">Ask questions in natural language and get instant answers</p>
        </div>
        
        {/* Dataset Selector */}
        <div className="mb-4">
          <select
            value={selectedFileId}
            onChange={(e) => setSelectedFileId(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {datasets.map((ds) => (
              <option key={ds.file_id} value={ds.file_id}>
                {ds.filename}
              </option>
            ))}
          </select>
        </div>
        
        {/* Suggestions */}
        {suggestions.length > 0 && messages.length === 0 && (
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-2 flex items-center">
              <Sparkles className="w-4 h-4 mr-1 text-yellow-500" />
              Try asking:
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => sendMessage(suggestion)}
                  className="text-sm bg-white border border-gray-200 hover:bg-blue-50 hover:border-blue-300 px-3 py-2 rounded-lg transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Chat Messages */}
        <div className="flex-1 bg-white border border-gray-200 rounded-lg overflow-hidden flex flex-col mb-4">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-3 ${
                    msg.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : msg.type === 'system'
                      ? 'bg-gray-100 text-gray-700'
                      : msg.type === 'error'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                  
                  {/* Render chart if available */}
                  {msg.chartType && msg.chartData && (
                    <div className="mt-4 bg-white rounded p-4">
                      <SimpleChart chartType={msg.chartType} data={msg.chartData} />
                    </div>
                  )}
                  
                  <span className="text-xs opacity-70 mt-2 block">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg px-4 py-3">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>
        
        {/* Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask a question about your data..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={() => sendMessage(query)}
            disabled={!query.trim() || loading}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

function SimpleChart({ chartType, data }: { chartType: string; data: any }) {
  if (chartType === 'bar' && data.labels) {
    const maxVal = Math.max(...data.datasets.flatMap((d: any) => d.data))
    return (
      <div className="h-40 flex items-end gap-2">
        {data.labels.map((label: string, i: number) => (
          <div key={i} className="flex-1 flex flex-col items-center">
            <div
              className="w-full bg-blue-500 rounded-t"
              style={{ height: `${(data.datasets[0].data[i] / maxVal) * 100}%` }}
            />
            <span className="text-xs text-gray-600 mt-1 truncate w-full text-center">{label}</span>
          </div>
        ))}
      </div>
    )
  }
  
  if (chartType === 'pie' && data.labels) {
    const total = data.values.reduce((a: number, b: number) => a + b, 0)
    return (
      <div className="flex gap-4">
        <div className="flex-1 space-y-1">
          {data.labels.map((label: string, i: number) => (
            <div key={i} className="text-sm">
              <span className="text-gray-600">{label}: </span>
              <span className="font-medium">{((data.values[i] / total) * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  
  return <p className="text-sm text-gray-500">Chart: {chartType}</p>
}
