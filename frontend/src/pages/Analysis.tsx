import { useState, useEffect } from 'react'
import axios from 'axios'
import { BarChart3, TrendingUp, AlertTriangle, Info } from 'lucide-react'

export default function Analysis() {
  const [datasets, setDatasets] = useState<any[]>([])
  const [selectedFileId, setSelectedFileId] = useState<string>('')
  const [statistics, setStatistics] = useState<any>(null)
  const [insights, setInsights] = useState<any>(null)
  const [anomalies, setAnomalies] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  
  useEffect(() => {
    loadDatasets()
  }, [])
  
  const loadDatasets = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/data/list')
      setDatasets(response.data)
      if (response.data.length > 0 && !selectedFileId) {
        setSelectedFileId(response.data[0].file_id)
      }
    } catch (err) {
      console.error('Failed to load datasets')
    }
  }
  
  const loadStatistics = async () => {
    if (!selectedFileId) return
    setLoading(true)
    try {
      const [statsRes, insightsRes, anomaliesRes] = await Promise.all([
        axios.get(`http://localhost:8000/api/analysis/statistics/${selectedFileId}`),
        axios.get(`http://localhost:8000/api/analysis/insights/${selectedFileId}`),
        axios.get(`http://localhost:8000/api/analysis/anomalies/${selectedFileId}`),
      ])
      setStatistics(statsRes.data)
      setInsights(insightsRes.data)
      setAnomalies(anomaliesRes.data)
    } catch (err) {
      console.error('Failed to load analysis')
    } finally {
      setLoading(false)
    }
  }
  
  useEffect(() => {
    if (selectedFileId) {
      loadStatistics()
    }
  }, [selectedFileId])
  
  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Data Analysis</h1>
        <p className="text-gray-600 mb-8">AI-powered statistical analysis and insights</p>
        
        {/* Dataset Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Dataset
          </label>
          <select
            value={selectedFileId}
            onChange={(e) => setSelectedFileId(e.target.value)}
            className="w-full max-w-md border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {datasets.map((ds) => (
              <option key={ds.file_id} value={ds.file_id}>
                {ds.filename} ({ds.rows} rows × {ds.columns} cols)
              </option>
            ))}
          </select>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {/* AI Insights */}
            {insights && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <TrendingUp className="w-6 h-6 mr-2 text-purple-600" />
                  AI Insights
                </h2>
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6 mb-6">
                  <p className="text-lg text-gray-800">{insights.summary}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights.insights.map((insight: any, idx: number) => (
                    <div
                      key={idx}
                      className="bg-white border border-gray-200 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                        <span className={`text-xs px-2 py-1 rounded ${
                          insight.confidence > 0.8
                            ? 'bg-green-100 text-green-700'
                            : insight.confidence > 0.6
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {(insight.confidence * 100).toFixed(0)}% confidence
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{insight.description}</p>
                      <span className="inline-block mt-2 text-xs bg-gray-100 px-2 py-1 rounded">
                        {insight.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Statistics */}
            {statistics && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <BarChart3 className="w-6 h-6 mr-2 text-blue-600" />
                  Statistical Summary
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Numeric Stats */}
                  {Object.keys(statistics.numeric_stats).length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="font-semibold mb-4">Numeric Columns</h3>
                      <div className="space-y-4">
                        {Object.entries(statistics.numeric_stats).map(([col, stats]: [string, any]) => (
                          <div key={col} className="border-b border-gray-100 pb-3 last:border-0">
                            <p className="font-medium text-sm mb-2">{col}</p>
                            <div className="grid grid-cols-3 gap-2 text-xs">
                              <div>
                                <span className="text-gray-500">Mean</span>
                                <p className="font-mono">{stats.mean?.toFixed(2) || 'N/A'}</p>
                              </div>
                              <div>
                                <span className="text-gray-500">Std</span>
                                <p className="font-mono">{stats.std?.toFixed(2) || 'N/A'}</p>
                              </div>
                              <div>
                                <span className="text-gray-500">Range</span>
                                <p className="font-mono">{stats.min?.toFixed(1)} - {stats.max?.toFixed(1)}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Missing Values */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-semibold mb-4 flex items-center">
                      <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
                      Data Quality
                    </h3>
                    <div className="space-y-2">
                      {Object.entries(statistics.missing_values).map(([col, count]: [string, any]) => {
                        const total = statistics.numeric_stats[col] || statistics.categorical_stats[col]
                        return (
                          <div key={col} className="flex items-center justify-between text-sm">
                            <span className="text-gray-700">{col}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-32 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    count > 10 ? 'bg-red-500' : count > 0 ? 'bg-yellow-500' : 'bg-green-500'
                                  }`}
                                  style={{ width: `${Math.min((count / 100) * 100, 100)}%` }}
                                />
                              </div>
                              <span className="text-gray-600 w-12 text-right">{count}</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Anomalies */}
            {anomalies && anomalies.anomaly_count > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <Info className="w-6 h-6 mr-2 text-orange-600" />
                  Anomalies Detected ({anomalies.anomaly_count})
                </h2>
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-2 px-3 font-medium">Column</th>
                          <th className="text-left py-2 px-3 font-medium">Index</th>
                          <th className="text-left py-2 px-3 font-medium">Value</th>
                          <th className="text-left py-2 px-3 font-medium">Method</th>
                        </tr>
                      </thead>
                      <tbody>
                        {anomalies.anomalies.slice(0, 20).map((anomaly: any, idx: number) => (
                          <tr key={idx} className="border-b border-gray-100">
                            <td className="py-2 px-3">{anomaly.column}</td>
                            <td className="py-2 px-3">{anomaly.index}</td>
                            <td className="py-2 px-3 font-mono">{anomaly.value.toFixed(2)}</td>
                            <td className="py-2 px-3">
                              <span className="text-xs bg-gray-100 px-2 py-1 rounded">{anomaly.method}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {anomalies.anomalies.length > 20 && (
                    <p className="text-sm text-gray-500 mt-4">
                      Showing 20 of {anomalies.anomaly_count} anomalies
                    </p>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
