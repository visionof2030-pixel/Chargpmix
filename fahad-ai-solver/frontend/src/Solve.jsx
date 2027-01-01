import { useState } from 'react'
import { api, readImage } from './api.js'
import { Status, useTask } from './common.jsx'
import Results from './Results.jsx'

export default function Solve({ course }) {
  const [text, setText] = useState('')
  const [images, setImages] = useState([])
  const [verify, setVerify] = useState(true)
  const [data, setData] = useState(null)
  const task = useTask()

  async function addFiles(files) {
    const picked = [...files].filter(f => f.type.startsWith('image/')).slice(0, 8 - images.length)
    const read = await Promise.all(picked.map(readImage))
    setImages(current => [...current, ...read].slice(0, 8))
  }

  const submit = e => {
    e.preventDefault()
    task.run(async () => {
      setData(null)
      const body = { text, course, verify, images: images.map(({ media_type, data }) => ({ media_type, data })) }
      setData(await api('/solve', { method: 'POST', body }))
    })
  }

  return (
    <>
      <form onSubmit={submit} className="card">
        <textarea value={text} onChange={e => setText(e.target.value)} onPaste={e => addFiles(e.clipboardData.files)}
          rows={7} dir="auto" aria-label="نص السؤال"
          placeholder="اكتب سؤالًا أو عدة أسئلة، أو الصق صورة للسؤال" />
        <div className="row">
          <input type="file" accept="image/*" multiple onChange={e => addFiles(e.target.files)} aria-label="صور الأسئلة" />
          <label><input type="checkbox" checked={verify} onChange={e => setVerify(e.target.checked)} /> تحقق مستقل</label>
          <button disabled={task.busy || (!text.trim() && !images.length)}>حل</button>
        </div>
        {images.length > 0 && (
          <div className="thumbs">
            {images.map((img, i) => (
              <button type="button" key={i} title="إزالة" onClick={() => setImages(images.filter((_, j) => j !== i))}>
                <img src={img.url} alt={`صورة ${i + 1}`} />
              </button>
            ))}
          </div>
        )}
      </form>
      <Status {...task} />
      <Results data={data} />
    </>
  )
}
