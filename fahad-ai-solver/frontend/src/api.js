export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = { 'X-Fahad-Client': 'ui' }
  if (body) headers['Content-Type'] = 'application/json'
  let res
  try {
    res = await fetch('/api' + path, { method, headers, body: form ?? (body && JSON.stringify(body)) })
  } catch {
    throw new Error('تعذّر الاتصال بالخادم')
  }
  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof data.detail === 'string' ? data.detail : `خطأ ${res.status}`)
  return data
}

export function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve({ media_type: file.type, data: reader.result.split(',')[1], url: reader.result })
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
