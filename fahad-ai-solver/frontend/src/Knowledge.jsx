import { useEffect, useState } from 'react'
import { api } from './api.js'
import { Status, useTask } from './common.jsx'

export default function Knowledge({ course, active }) {
  const [docs, setDocs] = useState([])
  const [warnings, setWarnings] = useState([])
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState(null)
  const [forceOcr, setForceOcr] = useState(false)
  const task = useTask()
  const load = async () => setDocs(await api('/documents'))
  useEffect(() => { if (active) task.run(load) }, [active])

  const upload = e => {
    const input = e.target
    task.run(async () => {
      setWarnings([])
      for (const file of input.files) {
        const form = new FormData()
        form.append('file', file)
        form.append('course', course)
        form.append('force_ocr', String(forceOcr))
        const info = await api('/documents', { method: 'POST', form })
        setWarnings(w => [...w, ...info.warnings, ...(info.duplicate ? [`${info.name}: مرفوع سابقًا`] : [])])
      }
      input.value = ''
      await load()
    })
  }
  const remove = doc => window.confirm(`حذف «${doc.name}»؟`) && task.run(async () => {
    await api(`/documents/${doc.id}`, { method: 'DELETE' })
    await load()
  })
  const search = e => {
    e.preventDefault()
    task.run(async () => setHits(await api(`/search?q=${encodeURIComponent(query)}&course=${encodeURIComponent(course)}`)))
  }

  return (
    <>
      <div className="card">
        <div className="row">
          <input type="file" accept=".pdf,.txt,.md" multiple onChange={upload} aria-label="ملفات المقرر" />
          <label><input type="checkbox" checked={forceOcr} onChange={e => setForceOcr(e.target.checked)} /> فرض OCR</label>
        </div>
        <p className="hint">تُضاف الملفات إلى المقرر المحدد أعلى الصفحة{course && `: ${course}`}.</p>
        <table>
          <thead><tr><th>الملف</th><th>المقرر</th><th>الصفحات</th><th>OCR</th><th></th></tr></thead>
          <tbody>
            {docs.map(d => (
              <tr key={d.id}>
                <td dir="auto">{d.name}</td><td>{d.course || '—'}</td><td>{d.pages}</td><td>{d.ocr_pages}</td>
                <td><button onClick={() => remove(d)}>حذف</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!docs.length && <p className="hint">لا توجد ملفات بعد.</p>}
      </div>
      <form className="card row" onSubmit={search}>
        <input className="url" value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث داخل الملفات" />
        <button disabled={!query.trim() || task.busy}>بحث</button>
      </form>
      <Status {...task} />
      {warnings.map((w, i) => <p key={i} className="warn">{w}</p>)}
      {hits && !hits.length && <p>لا نتائج.</p>}
      {hits?.map(h => (
        <blockquote key={h.chunk_id} dir="auto">{h.text}<footer>{h.document} — صفحة {h.page}</footer></blockquote>
      ))}
    </>
  )
}
