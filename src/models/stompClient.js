const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '')

function getWsUrl() {
  return API_BASE_URL.replace(/^http/i, 'ws') + '/ws'
}

function buildFrame(command, headers = {}, body = '') {
  const headerLines = Object.entries(headers).map(([k, v]) => `${k}:${v}`)
  return `${command}\n${headerLines.join('\n')}\n\n${body}\0`
}

function parseFrames(raw) {
  const chunks = raw.split('\0')
  const frames = []
  for (const chunk of chunks) {
    const trimmed = chunk.replace(/^\n+/, '')
    if (!trimmed) continue
    const sepIndex = trimmed.indexOf('\n\n')
    const head = sepIndex === -1 ? trimmed : trimmed.slice(0, sepIndex)
    const body = sepIndex === -1 ? '' : trimmed.slice(sepIndex + 2)
    const lines = head.split('\n')
    const command = lines[0]?.trim()
    const headers = {}
    for (let i = 1; i < lines.length; i += 1) {
      const colon = lines[i].indexOf(':')
      if (colon > 0) {
        headers[lines[i].slice(0, colon)] = lines[i].slice(colon + 1)
      }
    }
    frames.push({ command, headers, body })
  }
  return frames
}

export function createStompConnection({ token, subscriptions = [], onStatusChange }) {
  if (!token) return { close: () => {} }

  let socket
  let closed = false
  let buffer = ''

  try {
    socket = new WebSocket(getWsUrl())
  } catch {
    onStatusChange?.('disconnected')
    return { close: () => {} }
  }

  onStatusChange?.('connecting')

  socket.onopen = () => {
    if (closed) {
      socket.close()
      return
    }
    socket.send(
      buildFrame('CONNECT', {
        'accept-version': '1.2',
        Authorization: `Bearer ${token}`,
      }),
    )
  }

  socket.onmessage = (event) => {
    buffer += typeof event.data === 'string' ? event.data : ''
    if (!buffer.includes('\0')) return

    const lastNull = buffer.lastIndexOf('\0')
    const completePart = buffer.slice(0, lastNull + 1)
    buffer = buffer.slice(lastNull + 1)

    for (const frame of parseFrames(completePart)) {
      if (frame.command === 'CONNECTED') {
        onStatusChange?.('connected')
        subscriptions.forEach((sub, index) => {
          socket.send(
            buildFrame('SUBSCRIBE', {
              id: `sub-${index}`,
              destination: sub.destination,
            }),
          )
        })
      } else if (frame.command === 'MESSAGE') {
        const dest = frame.headers.destination
        const matched = subscriptions.find((sub) => sub.destination === dest)
        if (matched && frame.body) {
          try {
            matched.onMessage(JSON.parse(frame.body))
          } catch {
            // ignore non-JSON frame
          }
        }
      }
    }
  }

  socket.onerror = () => {
    onStatusChange?.('disconnected')
  }

  socket.onclose = () => {
    onStatusChange?.('disconnected')
  }

  return {
    close() {
      closed = true
      if (socket && socket.readyState === WebSocket.OPEN) {
        try {
          socket.send(buildFrame('DISCONNECT'))
        } catch {
          // ignore close error
        }
      }
      socket?.close()
    },
  }
}
