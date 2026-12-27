<script setup>
import { trackWhatsAppClick } from '@/utils/metaTracking'

const onPmocClick = () => {
  trackWhatsAppClick({
    contentName: 'PMOC - Empresas',
    contentCategory: 'empresas',
    serviceType: 'pmoc',
    audienceSegment: 'empresas',
    buttonLocation: 'ambientes_pmoc',
  })
}
</script>

<template>
  <section class="sec" id="ambientes">
    <div class="wrap">
      <div class="head">
        <h2>Soluções para Todos os Ambientes</h2>
        <p>
          Seja para o conforto da sua família ou para a infraestrutura da sua empresa, temos a
          equipe certa para o seu segmento.
        </p>
      </div>
      <div class="grid grid-ambientes">
        <div class="card">
          <h3>Segmento Residencial</h3>
          <p>
            Atendimento personalizado para todos os tipos de casas, sobrados e apartamentos,
            garantindo o conforto térmico e, acima de tudo, a proteção da saúde da sua família.
          </p>
          <p class="ambiente-lista">Casas, sobrados, apartamentos e varandas gourmet</p>
        </div>

        <div class="card">
          <h3>Segmento Empresarial e Comercial</h3>
          <p class="ambiente-lista">
            Lojas de shopping, escritórios, redes de academias, restaurantes, agências bancárias,
            clínicas médicas e empresas
          </p>
        </div>
      </div>

      <div class="pmoc-box">
        <div class="pmoc-txt">
          <h3>Para empresas: conheça a Lei do PMOC</h3>
          <p>
            Você sabia que a qualidade do ar em ambientes coletivos é protegida por lei? Pela Lei
            13.589/2018, locais públicos e privados de uso coletivo são obrigados a possuir o
            <strong>PMOC (Plano de Manutenção, Operação e Controle)</strong>. Estar em dia com o
            PMOC não é apenas evitar multas pesadas, mas garantir legalmente um ambiente seguro
            contra a proliferação de doenças e a <em>síndrome do edifício doente</em>.
          </p>
        </div>
        <a
          class="btn btn-claro"
          href="https://wa.me/5516993741071?text=Ol%C3%A1!%20Gostaria%20de%20entender%20melhor%20sobre%20a%20implanta%C3%A7%C3%A3o%20do%20PMOC%20na%20minha%20empresa."
          target="_blank"
          rel="noopener noreferrer"
          @click="onPmocClick"
        >
          Adequar minha empresa
        </a>
      </div>
    </div>
  </section>
</template>
