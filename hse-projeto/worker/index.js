const ALLOWED_EVENTS = new Set(['PageView', 'ViewContent', 'Contact', 'Lead'])
const META_GRAPH_VERSION = 'v22.0'

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...JSON_HEADERS,
      ...extraHeaders,
    },
  })
}

async function sha256Hex(value) {
  const normalized = String(value).trim().toLowerCase()
  const bytes = new TextEncoder().encode(normalized)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function parseCookie(cookieHeader, name) {
  if (!cookieHeader) return ''
  const parts = cookieHeader.split(';')
  const target = `${name}=`
  for (const part of parts) {
    const trimmed = part.trim()
    if (trimmed.startsWith(target)) {
      return decodeURIComponent(trimmed.slice(target.length))
    }
  }
  return ''
}

function isAllowedHost(hostname, requestHost) {
  const host = hostname.toLowerCase()
  if (host === requestHost.toLowerCase()) return true
  if (host === 'hsearcondicionado.com.br' || host === 'www.hsearcondicionado.com.br') return true
  if (host.endsWith('.workers.dev')) return true
  if (host === 'localhost' || host === '127.0.0.1') return true
  return false
}

function isAllowedOrigin(request) {
  const requestUrl = new URL(request.url)
  const originHeader = request.headers.get('Origin')
  if (originHeader) {
    try {
      const originUrl = new URL(originHeader)
      return isAllowedHost(originUrl.hostname, requestUrl.hostname)
    } catch {
      return false
    }
  }

  const refererHeader = request.headers.get('Referer')
  if (refererHeader) {
    try {
      const refererUrl = new URL(refererHeader)
      return isAllowedHost(refererUrl.hostname, requestUrl.hostname)
    } catch {
      return false
    }
  }

  return true
}

function normalizeBrazilianPhone(rawPhone) {
  const digits = String(rawPhone).replace(/\D/g, '')
  if (!digits) return ''
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`
  }
  return digits
}

function sanitizeString(value, maxLength = 200) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

function sanitizeCustomData(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const allowedKeys = [
    'content_name',
    'content_category',
    'service_type',
    'audience_segment',
    'button_location',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'currency',
    'value',
  ]
  const clean = {}
  for (const key of allowedKeys) {
    const val = raw[key]
    if (typeof val === 'string' && val.trim()) {
      clean[key] = val.trim().slice(0, 150)
    } else if (key === 'value' && typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      clean[key] = val
    }
  }
  return Object.keys(clean).length > 0 ? clean : undefined
}

async function handleMetaConfig(env) {
  const pixelId = sanitizeString(env.META_PIXEL_ID, 64) || null
  const capiEnabled = Boolean(pixelId && sanitizeString(env.META_CAPI_TOKEN, 512))
  return jsonResponse(
    {
      pixelId,
      capiEnabled,
    },
    200,
    {
      'Cache-Control': 'public, max-age=300',
    },
  )
}

async function handleMetaEvent(request, env) {
  if (!isAllowedOrigin(request)) {
    return jsonResponse({ ok: false, error: 'forbidden_origin' }, 403)
  }

  let body
  try {
    body = await request.json()
  } catch {
    return jsonResponse({ ok: false, error: 'invalid_json' }, 400)
  }

  const eventName = sanitizeString(body?.event_name, 64)
  if (!ALLOWED_EVENTS.has(eventName)) {
    return jsonResponse({ ok: false, error: 'invalid_event_name' }, 400)
  }

  const pixelId = sanitizeString(env.META_PIXEL_ID, 64)
  const accessToken = sanitizeString(env.META_CAPI_TOKEN, 512)
  if (!pixelId || !accessToken) {
    return jsonResponse({ ok: true, skipped: true, reason: 'not_configured' }, 200)
  }

  const cookieHeader = request.headers.get('Cookie') || ''
  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    (request.headers.get('X-Forwarded-For') || '').split(',')[0].trim()
  const clientUserAgent = request.headers.get('User-Agent') || ''

  const fbp = sanitizeString(body?.fbp, 200) || parseCookie(cookieHeader, '_fbp')
  const fbc = sanitizeString(body?.fbc, 300) || parseCookie(cookieHeader, '_fbc')

  const userData = {}
  if (clientIp) userData.client_ip_address = clientIp
  if (clientUserAgent) userData.client_user_agent = clientUserAgent
  if (fbp) userData.fbp = fbp
  if (fbc) userData.fbc = fbc

  if (body?.user_data && typeof body.user_data === 'object') {
    const phone = normalizeBrazilianPhone(body.user_data.phone || '')
    if (phone) {
      userData.ph = [await sha256Hex(phone)]
    }

    const name = sanitizeString(body.user_data.name, 120)
    if (name) {
      const firstName = name.split(/\s+/)[0]
      if (firstName) {
        userData.fn = [await sha256Hex(firstName)]
      }
    }

    const email = sanitizeString(body.user_data.email, 160)
    if (email && email.includes('@')) {
      userData.em = [await sha256Hex(email)]
    }
  }

  const eventId =
    sanitizeString(body?.event_id, 128) ||
    (typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}`)

  const eventSourceUrl =
    sanitizeString(body?.event_source_url, 500) || request.headers.get('Referer') || ''

  const customData = sanitizeCustomData(body?.custom_data)

  const eventPayload = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    action_source: 'website',
    user_data: userData,
  }

  if (eventSourceUrl) eventPayload.event_source_url = eventSourceUrl
  if (customData) eventPayload.custom_data = customData

  const graphPayload = {
    data: [eventPayload],
  }

  const testEventCode = sanitizeString(env.META_TEST_EVENT_CODE, 64)
  if (testEventCode) {
    graphPayload.test_event_code = testEventCode
  }

  const endpoint = `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`

  try {
    const metaRes = await fetch(endpoint, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify(graphPayload),
    })

    return jsonResponse({ ok: metaRes.ok, status: metaRes.status }, 200)
  } catch {
    return jsonResponse({ ok: false, error: 'meta_request_failed' }, 502)
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname === '/api/meta-config') {
      if (request.method !== 'GET') {
        return jsonResponse({ ok: false, error: 'method_not_allowed' }, 405)
      }
      return handleMetaConfig(env)
    }

    if (url.pathname === '/api/meta-event') {
      if (request.method !== 'POST') {
        return jsonResponse({ ok: false, error: 'method_not_allowed' }, 405)
      }
      return handleMetaEvent(request, env)
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'not_found' }, 404)
    }

    return env.ASSETS.fetch(request)
  },
}
