import { Routes, Route } from 'react-router-dom'
import { Calculator } from './pages/Calculator'
import { DelayPenalty } from './pages/DelayPenalty'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Calculator />} />
      <Route path="/delay-penalty" element={<DelayPenalty />} />
    </Routes>
  )
}

export default App
