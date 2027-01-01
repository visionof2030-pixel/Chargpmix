import { useEffect, useState } from 'react'
import { api } from './api.js'
import { Status, useTask } from './common.jsx'
import Results from './Results.jsx'

export default function History({ active }) {
  const [items, setItems] = useState([])
  const [usage, setUsage] = useState(null)
  const task = useTask()
  useEffect(() => {
    if (active) task.run(async () => { setItems(await api('/history')); setUsage(await api('/usage')) })
  }, [active])

  return (
    <>
      <Status {...task} />
      {usage && (
        <p className="card">
          {usage.calls} استدعاء — رموز الإدخال {usage.input_tokens} — الإخراج {usage.output_tokens} —
          التكلفة التقديرية <bdi>${usage.cost_usd.toFixed(3)}</bdi>
        </p>
      )}
      <Results data={items.length ? { warnings: [], results: items.map(i => i.result) } : null} />
      {!items.length && !task.busy && <p>لا يوجد سجل بعد.</p>}
    </>
  )
}
