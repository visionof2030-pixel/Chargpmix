import { useState } from 'react'

export function useTask() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function run(fn) {
    setBusy(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run }
}

export const Status = ({ busy, error }) => (
  <>
    {busy && <p className="busy" role="status">جارٍ العمل…</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </>
)

// Keeps "10-3=7" reading left-to-right inside Arabic sentences.
const MATH = /([0-9a-z(√π][0-9a-z().,^²³√π%]*(?:\s*[-+×÷*/=<>≤≥^−]\s*[-−]?[0-9a-z().,^²³√π%]+)+)/gi

export const Mixed = ({ text }) =>
  String(text).split(MATH).map((part, i) => (i % 2 ? <bdi key={i} dir="ltr">{part}</bdi> : part))
