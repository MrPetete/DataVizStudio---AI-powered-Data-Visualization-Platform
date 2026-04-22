import { Link } from 'react-router-dom'
import { BarChart3, Zap, Brain, MessageSquare } from 'lucide-react'

export default function Home() {
  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to DataViz Studio
          </h1>
          <p className="text-xl text-gray-600">
            AI-powered data visualization and analytics platform
          </p>
        </div>
        
        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <Upload className="w-12 h-12 text-blue-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Easy Import</h3>
            <p className="text-gray-600 text-sm">
              Upload CSV, Excel, or JSON files with drag-and-drop simplicity
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <Brain className="w-12 h-12 text-purple-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">AI Insights</h3>
            <p className="text-gray-600 text-sm">
              Automatic statistical analysis and intelligent insights
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <BarChart3 className="w-12 h-12 text-green-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Smart Charts</h3>
            <p className="text-gray-600 text-sm">
              AI-recommended visualizations based on your data
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <MessageSquare className="w-12 h-12 text-orange-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Natural Queries</h3>
            <p className="text-gray-600 text-sm">
              Ask questions about your data in plain language
            </p>
          </div>
        </div>
        
        {/* Quick Start */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Quick Start</h2>
          <ol className="space-y-3 mb-6">
            <li className="flex items-center">
              <span className="bg-white/20 rounded-full w-8 h-8 flex items-center justify-center mr-3">1</span>
              Import your dataset using the Import Data feature
            </li>
            <li className="flex items-center">
              <span className="bg-white/20 rounded-full w-8 h-8 flex items-center justify-center mr-3">2</span>
              Explore AI-generated insights and statistics
            </li>
            <li className="flex items-center">
              <span className="bg-white/20 rounded-full w-8 h-8 flex items-center justify-center mr-3">3</span>
              Create visualizations or ask questions naturally
            </li>
          </ol>
          <Link
            to="/import"
            className="inline-block bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
          >
            Get Started →
          </Link>
        </div>
        
        {/* Sample Datasets */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-4">Sample Datasets</h2>
          <p className="text-gray-600 mb-4">Try these sample datasets to explore the platform:</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SampleDatasetCard
              title="Sales Data"
              description="Monthly sales figures with product categories"
              columns={["Date", "Product", "Sales", "Region"]}
            />
            <SampleDatasetCard
              title="Student Performance"
              description="Academic performance metrics"
              columns={["Student", "Subject", "Score", "Grade"]}
            />
            <SampleDatasetCard
              title="Weather Data"
              description="Daily weather observations"
              columns={["Date", "Temperature", "Humidity", "Precipitation"]}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function SampleDatasetCard({ title, description, columns }: { title: string; description: string; columns: string[] }) {
  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-3">{description}</p>
      <div className="flex flex-wrap gap-2">
        {columns.map((col) => (
          <span key={col} className="text-xs bg-gray-100 px-2 py-1 rounded">
            {col}
          </span>
        ))}
      </div>
    </div>
  )
}

function Upload({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
  )
}
