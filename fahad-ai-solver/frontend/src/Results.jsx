import { Mixed } from './common.jsx'

const STATUS = {
  verified: 'متحقَّق منها', adjudicated: 'حُسمت بالتحكيم', disputed: 'مختلف عليها — راجعها',
  unverified: 'بلا تحقق', insufficient: 'المعطيات ناقصة', error: 'خطأ',
}
const LEVEL = { high: 'عالية', medium: 'متوسطة', low: 'منخفضة' }

function Result({ item }) {
  const q = item.question
  if (item.status === 'error') {
    return <article className="card low"><p dir="auto">{q.stem}</p><p className="error">{item.error}</p></article>
  }
  return (
    <article className={`card ${item.confidence_level}`}>
      <p className="meta">
        <span className="badge">{STATUS[item.status]}</span>
        <span>الثقة: {LEVEL[item.confidence_level]} ({Math.round(item.confidence * 100)}%)</span>
        <span>{q.subject}</span>
      </p>
      <p className="stem" dir="auto"><Mixed text={q.stem} /></p>
      {q.options.length > 0 && (
        <ol>
          {q.options.map((option, i) => (
            <li key={i} className={item.selected_options.includes(i + 1) ? 'chosen' : ''}>
              <bdi><Mixed text={option} /></bdi>
            </li>
          ))}
        </ol>
      )}
      <p className="answer" dir="auto"><strong>الإجابة:</strong> <Mixed text={item.answer || '—'} /></p>
      <p dir="auto"><Mixed text={item.explanation} /></p>
      <details>
        <summary>خطوات الحل والتحقق</summary>
        <p><strong>الطريقة:</strong> {item.method}</p>
        <ol>{item.steps.map((s, i) => <li key={i}><bdi><Mixed text={s} /></bdi></li>)}</ol>
        <ul>{item.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
        {item.checks.map((c, i) => (
          <p key={i} className="check">
            <code dir="ltr">{c.expression} = {c.value ?? '?'}</code>{' '}
            {c.passed === true ? '✓' : c.passed === false ? `✗ المتوقع ${c.expected}` : 'تعذّر الفحص'}
          </p>
        ))}
      </details>
      {item.citations.map((c, i) => (
        <blockquote key={i} dir="auto">{c.quote}<footer>{c.document} — صفحة {c.page}</footer></blockquote>
      ))}
    </article>
  )
}

export default function Results({ data }) {
  if (!data) return null
  return (
    <section>
      {data.warnings.map((w, i) => <p key={i} className="warn">{w}</p>)}
      {data.results.map((item, i) => <Result key={i} item={item} />)}
    </section>
  )
}
