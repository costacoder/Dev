<script setup>
import { trackWhatsAppClick } from '@/utils/metaTracking'

const onHeroClick = () => {
  trackWhatsAppClick({
    contentName: 'Orçamento - Capa',
    contentCategory: 'geral',
    serviceType: 'orcamento_geral',
    audienceSegment: 'geral',
    buttonLocation: 'hero',
  })
}
</script>

<template>
  <section class="capa" id="inicio">
    <div class="in">
      <div class="txt">
        <h1>
          <span style="color: #cdeac0">HSE da higienização à engenharia</span> com você, para o seu
          conforto térmico e saúde respiratória.
        </h1>
        <p>
          Uma empresa para projetar, instalar e manter a climatização da sua casa ou empresa, em
          Ribeirão Preto e região.
        </p>
        <a
          class="btn btn-claro"
          href="https://wa.me/5516993741071?text=Ol%C3%A1!%20Vi%20o%20site%20de%20voc%C3%AAs%20e%20gostaria%20de%20um%20or%C3%A7amento.%20Preciso%20de%3A%20"
          target="_blank"
          rel="noopener noreferrer"
          @click="onHeroClick"
        >
          <svg width="22" height="22" aria-hidden="true"><use href="#wa" /></svg>
          Pedir orçamento
        </a>
      </div>
    </div>
  </section>
</template>
