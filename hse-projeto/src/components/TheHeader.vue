<script setup>
import { ref } from 'vue'
import { trackWhatsAppClick } from '@/utils/metaTracking'

const menuDetails = ref(null)

const closeMenu = () => {
  if (menuDetails.value) {
    menuDetails.value.open = false
  }
}

const onBudgetClick = () => {
  trackWhatsAppClick({
    contentName: 'Orçamento - Cabeçalho',
    contentCategory: 'geral',
    serviceType: 'orcamento_geral',
    audienceSegment: 'geral',
    buttonLocation: 'header',
  })
}
</script>

<template>
  <header class="top">
    <a href="#inicio">
      <img src="/logo-hse-small.png" alt="HSE ar condicionado" />
    </a>

    <nav aria-label="Principal">
      <a href="#servicos">Serviços</a>
      <a href="#beneficios">Benefícios</a>
      <a href="#avaliacoes">Avaliações</a>
      <a href="#ambientes">Ambientes</a>
      <a href="#empresa">A Empresa</a>
      <a
        class="btn"
        href="https://wa.me/5516993741071?text=Ol%C3%A1!%20Vi%20o%20site%20de%20voc%C3%AAs%20e%20gostaria%20de%20um%20or%C3%A7amento."
        target="_blank"
        rel="noopener noreferrer"
        @click="onBudgetClick"
      >
        Orçamento
      </a>
    </nav>

    <details ref="menuDetails" class="menu">
      <summary aria-label="Abrir menu">
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" />
        </svg>
      </summary>
      <div>
        <a href="#servicos" @click="closeMenu">Serviços</a>
        <a href="#beneficios" @click="closeMenu">Benefícios</a>
        <a href="#avaliacoes" @click="closeMenu">Avaliações</a>
        <a href="#ambientes" @click="closeMenu">Ambientes</a>
        <a href="#empresa" @click="closeMenu">A Empresa</a>
      </div>
    </details>
  </header>
</template>
