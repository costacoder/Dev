<script setup>
import { trackWhatsAppClick } from '@/utils/metaTracking'

const onHigienizacaoClick = () => {
  trackWhatsAppClick({
    contentName: 'Higienização',
    contentCategory: 'residencial_comercial',
    serviceType: 'higienizacao',
    audienceSegment: 'residencial',
    buttonLocation: 'servicos',
  })
}

const onServicoTecnicoClick = () => {
  trackWhatsAppClick({
    contentName: 'Serviço Técnico',
    contentCategory: 'residencial_comercial',
    serviceType: 'servico_tecnico',
    audienceSegment: 'residencial_comercial',
    buttonLocation: 'servicos',
  })
}

const onEngenhariaClick = () => {
  trackWhatsAppClick({
    contentName: 'Engenharia / Projeto',
    contentCategory: 'empresas_obras',
    serviceType: 'engenharia',
    audienceSegment: 'empresas',
    buttonLocation: 'servicos',
  })
}
</script>

<template>
  <section class="sec sec-branca" id="servicos">
    <div class="wrap">
      <div class="head">
        <h2>O Que Fazemos por Você</h2>
        <p>Escolha o serviço e fale direto com a nossa equipe pelo WhatsApp.</p>
      </div>
      <div class="grid">
        <div class="card">
          <h3>Higienização</h3>
          <p>
            Limpeza da parte interna do aparelho, onde se acumulam poeira, mofo e bactérias que a
            lavagem do filtro não alcança.
          </p>
          <p><strong>Indicada quando</strong> há mau cheiro, manchas de mofo ou pouco vento.</p>
          <a
            class="link"
            href="https://wa.me/5516993741071?text=Ol%C3%A1!%20Quero%20um%20or%C3%A7amento%20de%20higieniza%C3%A7%C3%A3o%20de%20ar-condicionado."
            target="_blank"
            rel="noopener noreferrer"
            @click="onHigienizacaoClick"
          >
            Pedir higienização
          </a>
        </div>

        <div class="card">
          <h3>Serviço Técnico</h3>
          <p>
            Instalação e implementação de sistemas, manutenção preventiva, conserto e plano de
            manutenção.
          </p>
          <p>
            <strong>Indicado quando</strong> você vai instalar um aparelho ou o seu gela menos,
            pinga ou parou.
          </p>
          <a
            class="link"
            href="https://wa.me/5516993741071?text=Ol%C3%A1!%20Preciso%20de%20servi%C3%A7o%20t%C3%A9cnico%20(instala%C3%A7%C3%A3o%2C%20manuten%C3%A7%C3%A3o%20ou%20conserto)."
            target="_blank"
            rel="noopener noreferrer"
            @click="onServicoTecnicoClick"
          >
            Pedir serviço técnico
          </a>
        </div>

        <div class="card">
          <h3>Engenharia</h3>
          <p>
            Desenvolvimento de projetos de sistemas de climatização, de acordo com cada ambiente.
          </p>
          <p>
            <strong>Indicada quando</strong> você vai construir, reformar ou climatizar vários
            ambientes.
          </p>
          <a
            class="link"
            href="https://wa.me/5516993741071?text=Ol%C3%A1!%20Quero%20falar%20sobre%20um%20projeto%20de%20climatiza%C3%A7%C3%A3o."
            target="_blank"
            rel="noopener noreferrer"
            @click="onEngenhariaClick"
          >
            Falar sobre um projeto
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
