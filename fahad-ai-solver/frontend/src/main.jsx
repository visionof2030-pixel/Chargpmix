import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Browser from './Browser.jsx'
import History from './History.jsx'
import Knowledge from './Knowledge.jsx'
import Solve from './Solve.jsx'
import './styles.css'

const TABS = [['solve', 'حل سؤال', Solve], ['browser', 'المتصفح', Browser],
  ['knowledge', 'ملفات المقرر', Knowledge], ['history', 'السجل والتكلفة', History]]

function App() {
  const [tab, setTab] = useState('solve')
  const [course, setCourse] = useState('')
  return (
    <>
      <header>
        <h1>Fahad AI Solver</h1>
        <nav>
          {TABS.map(([id, name]) => (
            <button key={id} className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)}>{name}</button>
          ))}
        </nav>
        <label className="course">المقرر
          <input value={course} onChange={e => setCourse(e.target.value)} placeholder="كل المقررات" maxLength={100} />
        </label>
      </header>
      <main>
        {/* panels stay mounted so results survive switching tabs */}
        {TABS.map(([id, , Panel]) => (
          <div key={id} hidden={tab !== id}><Panel course={course.trim()} active={tab === id} /></div>
        ))}
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
