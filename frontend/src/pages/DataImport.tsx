import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, CheckCircle, XCircle } from 'lucide-react'
import axios from 'axios'

export default function DataImport() {
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState<{ file_id: string; filename: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [datasets, setDatasets] = useState<any[]>([])
  
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    
    setUploading(true)
    setError(null)
    
    try {
      const formData = new FormData()
      formData.append('file', acceptedFiles[0])
      
      const response = await axios.post('http://localhost:8000/api/data/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      
      setUploadResult(response.data)
      loadDatasets()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }, [])
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/json': ['.json'],
    },
  })
  
  const loadDatasets = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/data/list')
      setDatasets(response.data)
    } catch (err) {
      console.error('Failed to load datasets')
    }
  }
  
  const handleDelete = async (file_id: string) => {
    try {
      await axios.delete(`http://localhost:8000/api/data/${file_id}`)
      loadDatasets()
      if (uploadResult?.file_id === file_id) {
        setUploadResult(null)
      }
    } catch (err) {
      setError('Failed to delete dataset')
    }
  }
  
  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Import Data</h1>
        <p className="text-gray-600 mb-8">Upload your dataset to start analyzing</p>
        
        {/* Upload Zone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          {isDragActive ? (
            <p className="text-lg text-blue-600 font-medium">Drop your file here...</p>
          ) : (
            <>
              <p className="text-lg text-gray-700 mb-2">
                Drag & drop your file here, or click to select
              </p>
              <p className="text-sm text-gray-500">
                Supported formats: CSV, Excel (.xlsx, .xls), JSON
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Maximum file size: 50MB
              </p>
            </>
          )}
        </div>
        
        {uploading && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg flex items-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-3"></div>
            <p className="text-blue-700">Uploading and processing...</p>
          </div>
        )}
        
        {uploadResult && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start">
            <CheckCircle className="w-6 h-6 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-green-800">Upload successful!</p>
              <p className="text-sm text-green-700">File: {uploadResult.filename}</p>
              <p className="text-xs text-green-600 mt-1">File ID: {uploadResult.file_id}</p>
            </div>
          </div>
        )}
        
        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
            <XCircle className="w-6 h-6 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">Upload failed</p>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}
        
        {/* Dataset List */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-4">Your Datasets</h2>
          {datasets.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No datasets uploaded yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {datasets.map((dataset) => (
                <div
                  key={dataset.file_id}
                  className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <FileText className="w-8 h-8 text-blue-500 mr-4" />
                    <div>
                      <p className="font-medium">{dataset.filename}</p>
                      <p className="text-sm text-gray-500">
                        {dataset.rows} rows × {dataset.columns} columns
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">
                      {new Date(dataset.uploaded_at).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => handleDelete(dataset.file_id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
