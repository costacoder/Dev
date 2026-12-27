<script setup>
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import TheHeader from '@/components/TheHeader.vue'
import TheFooter from '@/components/TheFooter.vue'
import CookieBanner from '@/components/CookieBanner.vue'
import { initTrackingIfConsented, trackWhatsAppClick } from '@/utils/metaTracking'

const onFloatingWhatsAppClick = () => {
  trackWhatsAppClick({
    contentName: 'WhatsApp - Botão Flutuante',
    contentCategory: 'geral',
    serviceType: 'higienizacao_flutuante',
    audienceSegment: 'geral',
    buttonLocation: 'floating_whatsapp',
  })
}

onMounted(() => {
  initTrackingIfConsented()
})
</script>

<template>
  <svg width="0" height="0" style="position: absolute" aria-hidden="true">
    <symbol id="wa" viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.100-.7.300-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.800 2.800 4.400 3.900 1.600.7 2.300.7 3.100.6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200 0-.1-.2-.2-.5-.3z"
      />
    </symbol>
  </svg>

  <TheHeader />

  <main>
    <RouterView />
  </main>

  <TheFooter />

  <CookieBanner />

  <a
    class="zap"
    aria-label="Falar no WhatsApp"
    href="https://wa.me/5516993741071?text=Ol%C3%A1!%20Vi%20o%20site%20de%20voc%C3%AAs%20e%20gostaria%20de%20solicitar%20um%20or%C3%A7amento%20para%20limpeza%20de%20ar-condicionado."
    target="_blank"
    rel="noopener noreferrer"
    @click="onFloatingWhatsAppClick"
  >
    <svg aria-hidden="true"><use href="#wa" /></svg>
  </a>
</template>
