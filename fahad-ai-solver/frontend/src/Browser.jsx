import { useState } from 'react'
import { api } from './api.js'
import { Status, useTask } from './common.jsx'
import Results from './Results.jsx'

export default function Browser({ course }) {
  const [url, setUrl] = useState(`${location.origin.replace(':5173', ':8000')}/practice/quiz.html`)
  const [page, setPage] = useState(null)
  const [data, setData] = useState(null)
  const [report, setReport] = useState(null)
  const task = useTask()

  const clear = () => { setData(null); setReport(null) }
  const open = e => {
    e.preventDefault()
    task.run(async () => { clear(); setPage(await api('/browser/open', { method: 'POST', body: { url } })) })
  }
  const navigate = action => task.run(async () => {
    clear()
    setPage(await api('/browser/navigate', { method: 'POST', body: { action } }))
  })
  const reread = () => task.run(async () => setPage(await api('/browser/snapshot')))
  const solve = () => task.run(async () => {
    clear()
    setData(await api('/browser/solve', { method: 'POST', body: { course } }))
  })
  const apply = () => task.run(async () => {
    const out = await api('/browser/apply', { method: 'POST' })
    setReport(out)
    setPage(out.snapshot)
  })
  const act = el => task.run(async () => {
    let value = ''
    if (el.role === 'text' || el.role === 'select') {
      value = window.prompt(el.role === 'select' ? `اختر: ${el.options.join('، ')}` : 'القيمة', el.value)
      if (value === null) return
    }
    const action = { text: 'fill', select: 'select', radio: 'check', checkbox: 'check' }[el.role] ?? 'click'
    await api('/browser/act', { method: 'POST', body: { ref: el.ref, action, value } })
    setPage(await api('/browser/snapshot'))
  })
  const reset = () => task.run(async () => {
    await api('/browser/reset', { method: 'POST' })
    clear()
    setPage(null)
  })

  return (
    <>
      <form onSubmit={open} className="card">
        <div className="row">
          <input className="url" dir="ltr" value={url} onChange={e => setUrl(e.target.value)} aria-label="الرابط" />
          <button disabled={task.busy}>فتح</button>
        </div>
        <div className="row">
          <button type="button" disabled={!page || task.busy} onClick={() => navigate('back')}>السابق</button>
          <button type="button" disabled={!page || task.busy} onClick={() => navigate('forward')}>التالي</button>
          <button type="button" disabled={!page || task.busy} onClick={() => navigate('reload')}>تحديث</button>
          <button type="button" disabled={!page || task.busy} onClick={reread}>إعادة القراءة</button>
          <button type="button" disabled={!page || task.busy} onClick={solve}>حل أسئلة الصفحة</button>
          <button type="button" disabled={!data || !page?.interaction_allowed || task.busy} onClick={apply}>
            تعبئة الإجابات (تدريب)
          </button>
          <button type="button" disabled={task.busy} onClick={reset}>إعادة ضبط المتصفح</button>
        </div>
        <p className="hint">الوكيل لا يرسل ولا يعتمد أي تقييم. بعد أول تفاعل تُحجب طلبات الكتابة من الصفحة حتى إعادة الضبط.</p>
      </form>
      <Status {...task} />
      {report && (
        <div className="card">
          <p className="warn">{report.note}</p>
          <ul>
            {report.report.map((r, i) => (
              <li key={i}>سؤال {r.number || i + 1}: {r.applied.length ? `عُبّئ: ${r.applied.join('، ')}` : ''} {r.skipped.join('، ')}</li>
            ))}
          </ul>
        </div>
      )}
      <Results data={data} />
      {page && (
        <section className="card">
          <h2 dir="auto">{page.title}</h2>
          <p className="meta"><span dir="ltr">{page.url}</span>
            <span>{page.interaction_allowed ? 'بيئة تدريب: التفاعل مسموح' : 'قراءة فقط'}</span>
            {page.locked && <span className="badge">الكتابة محجوبة</span>}</p>
          {page.images.map((img, i) => <img key={i} className="shot" src={`data:image/png;base64,${img}`} alt="لقطة الصفحة" />)}
          <details>
            <summary>عناصر الصفحة ({page.elements.length})</summary>
            <ul className="elements">
              {page.elements.map(el => (
                <li key={el.ref}>
                  <code>{el.ref}</code> <span>{el.role}</span> <bdi>{el.label || el.name}</bdi>
                  {el.checked && ' ✓'}
                  {el.blocked_reason
                    ? <em>{el.blocked_reason}</em>
                    : page.interaction_allowed && <button type="button" disabled={task.busy} onClick={() => act(el)}>تفاعل</button>}
                </li>
              ))}
            </ul>
          </details>
        </section>
      )}
    </>
  )
}
