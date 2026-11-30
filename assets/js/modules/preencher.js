/*
 * Preenche o HTML com os dados de config.js.
 *   data-config="nome"            -> texto
 *   data-config-link="whatsapp"   -> href (whatsapp, instagram, mapa)
 *   data-config-lista="horarios"  -> lista de horários
 */
(function () {
  const Site = (window.Site = window.Site || {});

  function valor(caminho) {
    return caminho.split('.').reduce((obj, chave) => (obj == null ? undefined : obj[chave]), Site.config);
  }

  const links = {
    whatsapp: () => 'https://wa.me/' + Site.config.whatsapp,
    instagram: () => 'https://instagram.com/' + Site.config.instagram,
    mapa: () => Site.config.endereco.mapa
  };

  function iniciar() {
    if (!Site.config) return;

    document.querySelectorAll('[data-config]').forEach((el) => {
      const v = valor(el.dataset.config);
      if (v != null) el.textContent = v;
    });

    document.querySelectorAll('[data-config-link]').forEach((el) => {
      const gerar = links[el.dataset.configLink];
      if (!gerar) return;
      el.href = gerar();
      el.target = '_blank';
      el.rel = 'noopener';
    });

    document.querySelectorAll('[data-config-lista="horarios"]').forEach((ul) => {
      ul.replaceChildren(...Site.config.horarios.map((h) => {
        const li = document.createElement('li');
        li.className = 'footer__horario';
        const dias = document.createElement('span');
        dias.textContent = h.dias;
        const horas = document.createElement('span');
        horas.textContent = h.horas;
        li.append(dias, horas);
        return li;
      }));
    });

    document.querySelectorAll('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  Site.preencher = { iniciar };
})();
