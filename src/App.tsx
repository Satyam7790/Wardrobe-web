import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Landing } from './pages/Landing'
import { CreateAvatar } from './pages/CreateAvatar'
import { AddGarment } from './pages/AddGarment'
import { TryOn } from './pages/TryOn'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/avatar" element={<CreateAvatar />} />
        <Route path="/garment" element={<AddGarment />} />
        <Route path="/tryon" element={<TryOn />} />
      </Routes>
    </Layout>
  )
}

export default App
