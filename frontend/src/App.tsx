import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import DataImport from './pages/DataImport'
import Analysis from './pages/Analysis'
import Dashboard from './pages/Dashboard'
import ChatQuery from './pages/ChatQuery'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="import" element={<DataImport />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="chat" element={<ChatQuery />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
