function uploadUrl() {
  const base = process.env.VUE_APP_BASE_URI
  if (!base) throw new Error('API base URL is not configured.')
  return `${base}/uploadFile`
}

function downloadUrl() {
  const url = process.env.VUE_APP_INPUT_OUTPUT_URI
  if (!url) throw new Error('File download URL is not configured.')
  return url
}

export function objectUrl(key) {
  return key
}

export function keyFromLocation(location) {
  const value = String(location || '').trim()
  if (!value) return ''
  if (!/^https?:\/\//i.test(value)) return value.replace(/^\/+/, '').split('?')[0]
  const url = new URL(value)
  return decodeURIComponent(url.pathname.replace(/^\/+/, ''))
}

export const storageKeys = {
  partnerInput: (fileName) => `mirth-input/partner-input/${fileName}`,
  certificate: (containerName, fileName) => `mirth-input/${containerName}/${fileName}`,
  mappingFile: (fileName) => `mirth-input/${fileName}`,
  mappingDefinition: (fileName) => `mirth-input/mappings/${fileName}`,
  incidentAttachment: (fileName) => `mirth-output/Typing_Error/${fileName}`,
}

export async function putObject(key, body, contentType) {
  const endpoint = new URL(uploadUrl())
  endpoint.searchParams.set('key', key)
  const response = await fetch(endpoint.toString(), {
    method: 'POST',
    headers: { 'Content-Type': contentType || 'application/octet-stream' },
    body: body || '',
  })
  const text = await response.text()
  let data = null
  try { data = JSON.parse(text) } catch { data = null }
  if (response.ok && data && data.uploaded) return { key, url: key, status: response.status }
  if (response.status === 404 || !text) {
    throw new Error('Redeploy COMMON-CHANNEL so POST /commonChannel/uploadFile can store the file in S3.')
  }
  throw new Error((data && (data.message || data.error)) || text || 'S3 upload failed')
}

function readRequest(keyOrUrl) {
  const key = keyFromLocation(keyOrUrl)
  if (key.startsWith('mirth-output/')) {
    return { fileName: key.slice('mirth-output/'.length), requestType: 'output' }
  }
  if (key.startsWith('mirth-input/')) {
    return { fileName: key.slice('mirth-input/'.length), requestType: 'input' }
  }
  return { fileName: key, requestType: 'input' }
}

export async function getObject(keyOrUrl) {
  const response = await fetch(downloadUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ DocumentVisibility: readRequest(keyOrUrl) }),
  })
  if (!response.ok) {
    throw new Error('S3 download failed')
  }
  return response.blob()
}

export async function presignGet(key) {
  const fileBlob = await getObject(key)
  return URL.createObjectURL(fileBlob)
}

export async function listObjects(prefix) {
  const endpoint = new URL(uploadUrl().replace(/uploadFile$/, 'listFiles'))
  endpoint.searchParams.set('prefix', prefix)
  const response = await fetch(endpoint.toString(), { method: 'POST' })
  const text = await response.text()
  let data = null
  try { data = JSON.parse(text) } catch { data = null }
  if (response.ok && Array.isArray(data)) return data
  throw new Error((data && (data.message || data.error)) || text || 'S3 list failed')
}
