import { useState, useEffect } from 'react'
import axios from 'axios'
import { BarChart, LineChart, ScatterChart, PieChart } from 'recharts'
import { LayoutDashboard, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  const [datasets, setDatasets] = useState<any[]>([])
  const [selectedFileId, setSelectedFileId] = useState<string>('')
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [chartConfig, setChartConfig] = useState<any>(null)
  const [chartData, setChartData] = useState<any>(null)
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
  
  const loadRecommendations = async () => {
    if (!selectedFileId) return
    setLoading(true)
    try {
      const response = await axios.get(`http://localhost:8000/api/visualization/recommend/${selectedFileId}`)
      setRecommendations(response.data)
    } catch (err) {
      console.error('Failed to load recommendations')
    } finally {
      setLoading(false)
    }
  }
  
  useEffect(() => {
    if (selectedFileId) {
      loadRecommendations()
    }
  }, [selectedFileId])
  
  const renderChart = async (rec: any) => {
    setLoading(true)
    try {
      const config = {
        file_id: selectedFileId,
        chart_type: rec.chart_type,
        x_column: rec.suggested_columns.x?.[0] || rec.suggested_columns.column,
        y_columns: rec.suggested_columns.y?.slice(0, 3),
        title: rec.chart_name,
      }
      setChartConfig(config)
      
      const response = await axios.post('http://localhost:8000/api/visualization/render', config)
      setChartData(response.data)
    } catch (err) {
      console.error('Failed to render chart')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-gray-600 mb-8">Create and visualize charts</p>
        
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recommendations Panel */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                Recommended Charts
              </h2>
              <div className="space-y-3">
                {recommendations.map((rec, idx) => (
                  <button
                    key={idx}
                    onClick={() => renderChart(rec)}
                    className={`w-full text-left p-4 rounded-lg border transition-colors ${
                      chartConfig?.chart_type === rec.chart_type
                        ? 'bg-blue-50 border-blue-300'
                        : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{rec.chart_name}</span>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        {(rec.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">{rec.reason}</p>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Chart Display */}
            <div className="lg:col-span-2">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <LayoutDashboard className="w-5 h-5 mr-2 text-blue-600" />
                Chart Preview
              </h2>
              {chartData ? (
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold mb-4">{chartData.config.title}</h3>
                  <ChartRenderer chartType={chartData.chart_type} data={chartData.data} />
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
                  <LayoutDashboard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Select a recommended chart to visualize</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ChartRenderer({ chartType, data }: { chartType: string; data: any }) {
  switch (chartType) {
    case 'bar':
      return <BarChartRenderer data={data} />
    case 'line':
      return <LineChartRenderer data={data} />
    case 'scatter':
      return <ScatterChartRenderer data={data} />
    case 'pie':
      return <PieChartRenderer data={data} />
    case 'histogram':
      return <HistogramRenderer data={data} />
    default:
      return <p className="text-gray-500">Chart type not supported</p>
  }
}

function BarChartRenderer({ data }: { data: any }) {
  if (!data.datasets || data.datasets.length === 0) return null
  const chartData = data.labels.map((label: any, i: number) => ({
    name: label,
    ...Object.fromEntries(data.datasets.map((d: any) => [d.label, d.data[i]])),
  }))
  
  return (
    <div className="h-80 flex items-end justify-around gap-2 px-4">
      {chartData.map((point: any, i: number) => (
        <div key={i} className="flex flex-col items-center flex-1">
          <div className="flex gap-1 items-end h-60">
            {data.datasets.map((d: any, j: number) => (
              <div
                key={j}
                className="w-8 bg-blue-500 rounded-t transition-all hover:bg-blue-600"
                style={{
                  height: `${(d.data[i] / Math.max(...d.data)) * 100}%`,
                  minHeight: '4px',
                }}
                title={`${d.label}: ${d.data[i]}`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-600 mt-2 truncate max-w-full">{point.name}</span>
        </div>
      ))}
    </div>
  )
}

function LineChartRenderer({ data }: { data: any }) {
  const maxValue = Math.max(...data.datasets.flatMap((d: any) => d.data))
  const minValue = Math.min(...data.datasets.flatMap((d: any) => d.data))
  const range = maxValue - minValue || 1
  
  return (
    <div className="h-80 relative px-4">
      <svg className="w-full h-full" viewBox="0 0 800 300" preserveAspectRatio="none">
        {data.datasets.map((dataset: any, i: number) => {
          const points = dataset.data.map((value: number, idx: number) => {
            const x = (idx / (dataset.data.length - 1)) * 800
            const y = 300 - ((value - minValue) / range) * 280
            return `${x},${y}`
          }).join(' ')
          
          return (
            <g key={i}>
              <polyline
                fill="none"
                stroke={['#3b82f6', '#8b5cf6', '#10b981'][i % 3]}
                strokeWidth="2"
                points={points}
              />
            </g>
          )
        })}
      </svg>
      <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-500 px-4">
        <span>{data.labels[0]}</span>
        <span>{data.labels[Math.floor(data.labels.length / 2)]}</span>
        <span>{data.labels[data.labels.length - 1]}</span>
      </div>
    </div>
  )
}

function ScatterChartRenderer({ data }: { data: any }) {
  const maxX = Math.max(...data.x)
  const minX = Math.min(...data.x)
  const maxY = Math.max(...data.y)
  const minY = Math.min(...data.y)
  
  return (
    <div className="h-80 relative border-l border-b border-gray-300">
      <svg className="w-full h-full" viewBox="0 0 400 300" preserveAspectRatio="none">
        {data.x.map((x: number, i: number) => {
          const cx = ((x - minX) / (maxX - minX || 1)) * 380 + 20
          const cy = 300 - ((data.y[i] - minY) / (maxY - minY || 1)) * 280 - 20
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="4"
              fill="#3b82f6"
              opacity="0.6"
              className="hover:opacity-100"
            />
          )
        })}
      </svg>
    </div>
  )
}

function PieChartRenderer({ data }: { data: any }) {
  const total = data.values.reduce((a: number, b: number) => a + b, 0)
  let currentAngle = 0
  const colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444']
  
  return (
    <div className="h-80 flex items-center justify-center">
      <svg viewBox="0 0 100 100" className="w-64 h-64">
        {data.values.map((value: number, i: number) => {
          const sliceAngle = (value / total) * 360
          const startAngle = currentAngle
          const endAngle = currentAngle + sliceAngle
          currentAngle = endAngle
          
          const startRad = (startAngle - 90) * (Math.PI / 180)
          const endRad = (endAngle - 90) * (Math.PI / 180)
          
          const x1 = 50 + 40 * Math.cos(startRad)
          const y1 = 50 + 40 * Math.sin(startRad)
          const x2 = 50 + 40 * Math.cos(endRad)
          const y2 = 50 + 40 * Math.sin(endRad)
          
          const largeArc = sliceAngle > 180 ? 1 : 0
          
          const pathD = `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`
          
          return (
            <path
              key={i}
              d={pathD}
              fill={colors[i % colors.length]}
              className="hover:opacity-80 transition-opacity"
            >
              <title>{data.labels[i]}: {((value / total) * 100).toFixed(1)}%</title>
            </path>
          )
        })}
      </svg>
      <div className="ml-4 space-y-1">
        {data.labels.map((label: string, i: number) => (
          <div key={i} className="flex items-center text-sm">
            <div
              className="w-3 h-3 rounded mr-2"
              style={{ backgroundColor: colors[i % colors.length] }}
            />
            <span className="text-gray-600">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function HistogramRenderer({ data }: { data: any }) {
  const maxCount = Math.max(...data.counts)
  
  return (
    <div className="h-80 flex items-end justify-around gap-1 px-4">
      {data.counts.map((count: number, i: number) => (
        <div
          key={i}
          className="flex-1 bg-blue-500 rounded-t hover:bg-blue-600 transition-all"
          style={{
            height: `${(count / maxCount) * 100}%`,
            minHeight: '4px',
          }}
          title={`${data.bins[i].toFixed(2)} - ${data.bins[i + 1].toFixed(2)}: ${count}`}
        />
      ))}
    </div>
  )
}
