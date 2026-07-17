import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import Workspace from '@/pages/Workspace'
import Clarify from '@/pages/Clarify'
import TaskWorkspace from '@/pages/TaskWorkspace'
import Report from '@/pages/Report'
import Research from '@/pages/Research'
import Knowledge from '@/pages/Knowledge'
import Experts from '@/pages/Experts'
import Intelligence from '@/pages/Intelligence'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Workspace />} />
          <Route path="research" element={<Research />} />
          <Route path="knowledge" element={<Knowledge />} />
          <Route path="experts" element={<Experts />} />
          <Route path="intelligence" element={<Intelligence />} />
        </Route>
        <Route path="/clarify" element={<Clarify />} />
        <Route path="/workspace/task" element={<TaskWorkspace />} />
        <Route path="/report" element={<Report />} />
      </Routes>
    </Router>
  )
}
