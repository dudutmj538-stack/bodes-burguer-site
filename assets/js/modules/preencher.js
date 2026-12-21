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

    // Horário na seção "Onde estamos" (por cidade)
    document.querySelectorAll('[data-horarios-local]').forEach((box) => {
      const lista = Site.config.horarios || [];
      box.replaceChildren(...lista.map((h, i) => {
        const linha = document.createElement('div');
        linha.className = 'local__horario';
        const dias = document.createElement('span');
        dias.className = 'local__horario-dias';
        dias.textContent = h.dias;
        const horas = document.createElement('span');
        horas.className = 'local__horario-horas';
        if (/fechado/i.test(h.horas)) horas.classList.add('is-fechado');
        horas.textContent = h.horas;
        linha.append(dias, horas);
        return linha;
      }));
    });

    // Nome da cidade atual (no cabeçalho)
    document.querySelectorAll('[data-cidade-nome]').forEach((el) => {
      el.textContent = Site.rotuloCidade ? Site.rotuloCidade[Site.cidadeAtual] : (Site.config.cidade || '');
    });

    // Como funciona a entrega nesta cidade
    document.querySelectorAll('[data-entrega-info]').forEach((el) => {
      const e = Site.config.entrega || {};
      if (e.tipo === 'gratis') { el.textContent = 'Entrega grátis e também retirada no balcão.'; return; }
      const taxas = (Site.config.bairros || []).map((b) => b[1]);
      if (taxas.length) el.textContent = `Taxa de entrega por bairro, de ${Site.util ? Site.util.preco(Math.min(...taxas)) : 'R$ ' + Math.min(...taxas)} a ${Site.util ? Site.util.preco(Math.max(...taxas)) : 'R$ ' + Math.max(...taxas)}.`;
    });

    // Rodapé: as duas lojas (endereço e contato de cada cidade)
    document.querySelectorAll('[data-lojas]').forEach((box) => {
      if (!Site.cidades) return;
      box.innerHTML = '<h3 class="footer__titulo">Nossas lojas</h3><div class="footer__lojas-grade">' +
        Site.CIDADES.map((c) => {
          const o = Site.cidades[c];
          const atual = c === Site.cidadeAtual;
          return `<div class="footer-loja${atual ? ' footer-loja--atual' : ''}">
            <strong>${o.cidade} <span>${o.uf}</span>${atual ? ' <em>· você está aqui</em>' : ''}</strong>
            <p>${o.endereco.linha1}<br>${o.endereco.linha2}</p>
            <p><a class="link-externo" href="https://wa.me/${o.whatsapp}" target="_blank" rel="noopener">WhatsApp ${o.whatsappExibicao}</a></p>
            <p><a class="link-externo" href="${o.endereco.mapa}" target="_blank" rel="noopener">Ver no mapa</a></p>
            ${atual ? '' : `<p><button type="button" class="footer-loja__trocar" data-escolher-cidade="${c}">Ver cardápio de ${o.cidade}</button></p>`}
          </div>`;
        }).join('') + '</div>';
      // Botões de trocar para a outra cidade (dentro do rodapé)
      box.querySelectorAll('[data-escolher-cidade]').forEach((b) => {
        b.addEventListener('click', () => { Site.definirCidade && Site.esquecerCidade(); try { localStorage.setItem('bodes-cidade', b.dataset.escolherCidade); } catch (e) {} location.href = location.pathname; });
      });
    });

    document.querySelectorAll('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  Site.preencher = { iniciar };
})();
