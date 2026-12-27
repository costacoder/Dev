<script setup>
import { computed, onBeforeUnmount, onMounted } from 'vue'
import {
  acceptCookiesAndInit,
  closePrivacyPreferences,
  consentStatus,
  openPrivacyPreferences,
  privacyDialogOpen,
  rejectCookies,
} from '@/utils/metaTracking'

const showBanner = computed(() => consentStatus.value === null && !privacyDialogOpen.value)

const onKeyDown = (event) => {
  if (event.key === 'Escape' && privacyDialogOpen.value) {
    closePrivacyPreferences()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <aside
    v-if="showBanner"
    class="cookie-banner"
    role="region"
    aria-label="Aviso de cookies e privacidade"
  >
    <p>
      Usamos cookies para melhorar sua experiência e medir o desempenho dos nossos anúncios (Meta).
      Você pode aceitar ou recusar os cookies de medição.
    </p>
    <div class="cookie-actions">
      <button type="button" class="btn-text-link" @click="openPrivacyPreferences">
        Política de Privacidade
      </button>
      <div class="cookie-btns">
        <button type="button" class="btn-cookie btn-cookie-sec" @click="rejectCookies">
          Recusar
        </button>
        <button type="button" class="btn-cookie btn-cookie-pri" @click="acceptCookiesAndInit">
          Aceitar
        </button>
      </div>
    </div>
  </aside>

  <div
    v-if="privacyDialogOpen"
    class="privacy-backdrop"
    @click.self="closePrivacyPreferences"
  >
    <div
      class="privacy-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div class="privacy-modal-header">
        <h2 id="privacy-modal-title">Política de Privacidade e Cookies (LGPD)</h2>
        <button
          type="button"
          class="privacy-close"
          aria-label="Fechar política de privacidade"
          @click="closePrivacyPreferences"
        >
          ×
        </button>
      </div>

      <div class="privacy-modal-body">
        <p>
          A <strong>HSE Ar Condicionado</strong> (CNPJ <strong>55.388.178/0001-43</strong>), com
          atendimento em Ribeirão Preto e região, respeita a sua privacidade e atua em conformidade
          com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
        </p>

        <h3>1. Cookies de medição e anúncios</h3>
        <p>
          Somente com o seu consentimento, utilizamos o <strong>Meta Pixel</strong> e a
          <strong>API de Conversões da Meta</strong> (enviada de forma segura pelo nosso próprio
          servidor) para entender quais serviços despertam mais interesse e melhorar a entrega dos
          nossos anúncios. Isso pode incluir o identificador de navegador/clique da Meta
          (<code>_fbp</code> e <code>_fbc</code>), parâmetros de origem (UTM), endereço IP, tipo de
          navegador e a página/serviço clicado.
        </p>

        <h3>2. Contato pelo WhatsApp</h3>
        <p>
          Ao clicar em qualquer botão de orçamento ou no botão do WhatsApp, você é redirecionado
          voluntariamente para o nosso atendimento oficial no número
          <strong>(16) 99374-1071</strong>. As informações enviadas na conversa são utilizadas
          exclusivamente para responder ao seu pedido de orçamento e executar o serviço solicitado.
        </p>

        <h3>3. Seus direitos (LGPD)</h3>
        <p>
          Você pode recusar os cookies de medição sem qualquer prejuízo à navegação ou ao contato
          pelo WhatsApp. Também pode alterar sua preferência a qualquer momento pelo link
          <em>“Privacidade e cookies”</em> no rodapé do site, ou solicitar informações sobre seus
          dados pelo nosso WhatsApp oficial.
        </p>

        <p class="privacy-status">
          Preferência atual:
          <strong>
            {{
              consentStatus === 'accepted'
                ? 'Cookies de medição aceitos'
                : consentStatus === 'rejected'
                  ? 'Cookies de medição recusados'
                  : 'Ainda não definida'
            }}
          </strong>
        </p>
      </div>

      <div class="privacy-modal-footer">
        <button type="button" class="btn-cookie btn-cookie-sec" @click="rejectCookies">
          Recusar cookies de medição
        </button>
        <button type="button" class="btn-cookie btn-cookie-pri" @click="acceptCookiesAndInit">
          Aceitar cookies de medição
        </button>
      </div>
    </div>
  </div>
</template>
