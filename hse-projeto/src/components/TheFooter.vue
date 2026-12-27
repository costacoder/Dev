<script setup>
import { openPrivacyPreferences, trackWhatsAppClick } from '@/utils/metaTracking'

const onFooterWhatsAppClick = () => {
  trackWhatsAppClick({
    contentName: 'WhatsApp - Rodapé',
    contentCategory: 'geral',
    serviceType: 'contato_direto',
    audienceSegment: 'geral',
    buttonLocation: 'footer',
  })
}
</script>

<template>
  <footer class="site-footer">
    <div class="wrap">
      <div class="grid grid-footer">
        <div>
          <strong>HSE ar condicionado</strong>
          <p>Atendimento em Ribeirão Preto e região</p>
        </div>
        <div>
          <strong>WhatsApp</strong>
          <p>
            <a
              href="https://wa.me/5516993741071"
              class="footer-link"
              target="_blank"
              rel="noopener noreferrer"
              @click="onFooterWhatsAppClick"
            >
              (16) 99374-1071
            </a>
          </p>
        </div>
        <div>
          <strong>Horário de atendimento</strong>
          <p>Segunda a sexta-feira, das 8h às 18h</p>
        </div>
      </div>

      <div class="footer-copy">
        <p>HSE ar condicionado, CNPJ 55.388.178/0001-43</p>
        <div class="footer-meta-row">
          <span>© {{ new Date().getFullYear() }} — Todos os direitos reservados</span>
          <button type="button" class="footer-privacy-btn" @click="openPrivacyPreferences">
            Privacidade e cookies
          </button>
        </div>
      </div>
    </div>
  </footer>
</template>
