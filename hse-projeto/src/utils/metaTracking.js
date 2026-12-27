import { ref } from 'vue'

const CONSENT_STORAGE_KEY = 'hse_cookie_consent'
const UTM_STORAGE_KEY = 'hse_utm_params'
const VIEW_CONTENT_SENT_KEY = 'hse_view_content_sent'
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 90 // 90 dias

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']

export const privacyDialogOpen = ref(false)
export const consentStatus = ref(readStoredConsent())

let configPromise = null
let cachedConfig = null
let pixelLoaded = false
let pixelInitializedId = null
let trackingStarted = false
let pageViewSent = false
let viewContentListenersAttached = false

function readStoredConsent() {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    return value === 'accepted' || value === 'rejected' ? value : null
  } catch {
    return null
  }
}

export function getConsentStatus() {
  return readStoredConsent()
}

export function setConsentStatus(status) {
  if (status !== 'accepted' && status !== 'rejected') return
  consentStatus.value = status
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, status)
  } catch {
    // Armazenamento indisponivel (ex.: modo privado restrito)
  }
}

export function openPrivacyPreferences() {
  privacyDialogOpen.value = true
}

export function closePrivacyPreferences() {
  privacyDialogOpen.value = false
}

function readCookie(name) {
  const target = `${name}=`
  const parts = document.cookie ? document.cookie.split(';') : []
  for (const part of parts) {
    const trimmed = part.trim()
    if (trimmed.startsWith(target)) {
      return decodeURIComponent(trimmed.slice(target.length))
    }
  }
  return ''
}

function writeCookie(name, value) {
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${COOKIE_MAX_AGE_SECONDS}; path=/; SameSite=Lax`
}

function generateEventId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

function captureAttributionParams() {
  const params = new URLSearchParams(window.location.search)

  const fbclid = params.get('fbclid')
  if (fbclid) {
    const existingFbc = readCookie('_fbc')
    if (!existingFbc || !existingFbc.endsWith(`.${fbclid}`)) {
      writeCookie('_fbc', `fb.1.${Date.now()}.${fbclid}`)
    }
  }

  if (!readCookie('_fbp')) {
    const rand = Math.floor(1000000000 + Math.random() * 9000000000)
    writeCookie('_fbp', `fb.1.${Date.now()}.${rand}`)
  }

  const foundUtms = {}
  for (const key of UTM_KEYS) {
    const value = params.get(key)
    if (value) foundUtms[key] = value.trim().slice(0, 150)
  }

  if (Object.keys(foundUtms).length > 0) {
    try {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(foundUtms))
    } catch {
      // Ignora erro de sessionStorage
    }
  }
}

function getStoredUtms() {
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

async function resolveMetaConfig() {
  if (cachedConfig) return cachedConfig
  if (configPromise) return configPromise

  const envPixelId = (import.meta.env.VITE_META_PIXEL_ID || '').trim()
  configPromise = (async () => {
    try {
      const response = await fetch('/api/meta-config', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      })
      if (response.ok) {
        const data = await response.json()
        cachedConfig = {
          pixelId: envPixelId || data?.pixelId || null,
          capiEnabled: Boolean(data?.capiEnabled),
        }
        return cachedConfig
      }
    } catch {
      // Em ambiente local (vite dev) /api/meta-config pode nao existir
    }

    cachedConfig = {
      pixelId: envPixelId || null,
      capiEnabled: false,
    }
    return cachedConfig
  })()

  return configPromise
}

function ensureFbqStub() {
  if (window.fbq) return
  const fbq = function (...args) {
    if (fbq.callMethod) {
      fbq.callMethod.apply(fbq, args)
    } else {
      fbq.queue.push(args)
    }
  }
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  window.fbq = fbq
  window._fbq = fbq
}

function loadMetaPixel(pixelId) {
  if (!pixelId) return
  ensureFbqStub()

  if (!pixelLoaded) {
    pixelLoaded = true
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://connect.facebook.net/en_US/fbevents.js'
    const firstScript = document.getElementsByTagName('script')[0]
    if (firstScript && firstScript.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript)
    } else {
      document.head.appendChild(script)
    }
  }

  if (pixelInitializedId !== pixelId) {
    pixelInitializedId = pixelId
    window.fbq('init', pixelId)
  }
}

function sendServerEvent(payload, useBeacon = false) {
  const json = JSON.stringify(payload)

  if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const blob = new Blob([json], { type: 'application/json' })
    const sent = navigator.sendBeacon('/api/meta-event', blob)
    if (sent) return
  }

  fetch('/api/meta-event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: json,
    keepalive: true,
  }).catch(() => {
    // Falha silenciosa para nunca atrapalhar a navegacao do usuario
  })
}

export function trackMetaEvent(eventName, customData = {}, userData = undefined, options = {}) {
  if (getConsentStatus() !== 'accepted') return

  const { useBeacon = false } = options
  const eventId = generateEventId()
  const enrichedCustomData = {
    ...getStoredUtms(),
    ...customData,
  }

  const dispatch = (config) => {
    if (!config || (!config.pixelId && !config.capiEnabled)) return

    if (config.pixelId) {
      loadMetaPixel(config.pixelId)
      if (window.fbq) {
        window.fbq('track', eventName, enrichedCustomData, { eventID: eventId })
      }
    }

    if (config.capiEnabled) {
      const serverPayload = {
        event_name: eventName,
        event_id: eventId,
        event_source_url: window.location.href,
        fbp: readCookie('_fbp'),
        fbc: readCookie('_fbc'),
        custom_data: enrichedCustomData,
      }
      if (userData && typeof userData === 'object') {
        serverPayload.user_data = userData
      }
      sendServerEvent(serverPayload, useBeacon)
    }
  }

  if (cachedConfig) {
    dispatch(cachedConfig)
    return
  }

  // Para cliques que abrem link externo, envia para a API diretamente se necessario sem perder o evento
  if (useBeacon) {
    const envPixelId = (import.meta.env.VITE_META_PIXEL_ID || '').trim()
    if (envPixelId) {
      loadMetaPixel(envPixelId)
      if (window.fbq) {
        window.fbq('track', eventName, enrichedCustomData, { eventID: eventId })
      }
    }
    sendServerEvent(
      {
        event_name: eventName,
        event_id: eventId,
        event_source_url: window.location.href,
        fbp: readCookie('_fbp'),
        fbc: readCookie('_fbc'),
        custom_data: enrichedCustomData,
        ...(userData && typeof userData === 'object' ? { user_data: userData } : {}),
      },
      true,
    )
    return
  }

  resolveMetaConfig().then(dispatch)
}

function attachEngagedViewContentTrigger() {
  if (viewContentListenersAttached) return
  try {
    if (window.sessionStorage.getItem(VIEW_CONTENT_SENT_KEY) === '1') return
  } catch {
    // Ignora erro de sessionStorage
  }

  viewContentListenersAttached = true
  let timerId = null

  const fireViewContent = () => {
    if (getConsentStatus() !== 'accepted') return
    try {
      if (window.sessionStorage.getItem(VIEW_CONTENT_SENT_KEY) === '1') return
      window.sessionStorage.setItem(VIEW_CONTENT_SENT_KEY, '1')
    } catch {
      // Ignora erro de sessionStorage
    }
    cleanup()
    trackMetaEvent('ViewContent', {
      content_name: 'Leitura Engajada - HSE',
      content_category: 'engajamento',
    })
  }

  const onScroll = () => {
    const doc = document.documentElement
    const scrollable = doc.scrollHeight - window.innerHeight
    if (scrollable <= 0) return
    const depth = (window.scrollY || doc.scrollTop) / scrollable
    if (depth >= 0.35) {
      fireViewContent()
    }
  }

  const cleanup = () => {
    window.removeEventListener('scroll', onScroll)
    if (timerId !== null) {
      window.clearTimeout(timerId)
      timerId = null
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  timerId = window.setTimeout(() => {
    if (document.visibilityState === 'visible') {
      fireViewContent()
    } else {
      cleanup()
    }
  }, 15000)
}

async function startTracking() {
  if (trackingStarted || getConsentStatus() !== 'accepted') return
  trackingStarted = true

  captureAttributionParams()

  const config = await resolveMetaConfig()
  if (!config.pixelId && !config.capiEnabled) {
    trackingStarted = false
    return
  }

  if (config.pixelId) {
    loadMetaPixel(config.pixelId)
  }

  if (!pageViewSent) {
    pageViewSent = true
    trackMetaEvent('PageView')
  }

  attachEngagedViewContentTrigger()
}

export function initTrackingIfConsented() {
  if (getConsentStatus() === 'accepted') {
    startTracking()
  }
}

export function acceptCookiesAndInit() {
  setConsentStatus('accepted')
  closePrivacyPreferences()
  startTracking()
}

export function rejectCookies() {
  setConsentStatus('rejected')
  closePrivacyPreferences()
}

export function trackWhatsAppClick({
  contentName,
  contentCategory,
  serviceType,
  audienceSegment,
  buttonLocation,
}) {
  trackMetaEvent(
    'Contact',
    {
      content_name: contentName,
      content_category: contentCategory,
      service_type: serviceType,
      audience_segment: audienceSegment,
      button_location: buttonLocation,
    },
    undefined,
    { useBeacon: true },
  )
}
