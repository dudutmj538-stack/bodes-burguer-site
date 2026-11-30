# Pendências da demonstração Bode's Burguer

Cardápio, preços, adicionais, taxas por bairro, horários, WhatsApp e Instagram foram copiados do
cardápio público em `instadelivery.com.br/bodesburguerBM` em 29/11/2026.

## Para confirmar com a loja

- **Nome e cidade**: a página de referência é da "BODE'S BURGUER BM", em Barra Mansa (RJ).
  O Instagram cadastrado é `@bodesburguer_bn`. Confirmar se é a mesma loja da Bode Burguer Bananal.
- **Autorização**: logo, fotos e cardápio pertencem à loja. O site é só uma demonstração local
  e não deve ser publicado sem autorização.
- **Envio de pedidos**: `modoDemonstracao: true` em `assets/js/config.js` abre o WhatsApp sem
  destinatário. Trocar para `false` só quando a loja aprovar, aí os pedidos vão para (24) 99975-9304.
- **Endereço sem número**: o cadastro traz só "R. Dr. Mario Ramos - Centro, Barra Mansa".
- **Taxa de serviço**: o cadastro tem um campo de taxa de serviço igual a 10, sem indicação se é
  valor ou porcentagem. Não foi aplicada no site.

## Fotos

- **Resolução**: as fotos originais têm no máximo 500 × 500 px. Pedir as originais em alta resolução,
  principalmente a do Bacon Gorgonzola, que aparece grande na primeira tela.
- **Sem foto no cardápio de referência** (aparecem com um bloco "Foto a enviar"):
  - Mostarda com mel do chef
  - molho furioso
- **Bebidas com fotos genéricas** do banco de imagens do InstaDelivery (Guaravita, Guaraná Antarctica,
  Fanta Uva, Fanta Laranja, Coca-Cola KS, Sprite, Energético Monster). São fotos reais de produto,
  mas não foram tiradas pela loja.
- **Seção "Na chapa"**: fotos e vídeo ilustrativos do Pexels (licença gratuita), sinalizados no site.
  O ideal é substituir por fotos e vídeos da cozinha da própria loja.
  - carne.jpg: pexels.com/photo/36727309
  - queijo.jpg: pexels.com/photo/27049612
  - bacon.jpg: pexels.com/photo/32651605
  - montagem.jpg: pexels.com/photo/31650312
  - final.jpg: pexels.com/photo/24245659
  - chapa.mp4: pexels.com/video/8523306

## Apresentação "por dentro do lanche"

- A loja não tem fotos separadas de cada ingrediente. A desmontagem usa a **foto real de cada lanche,
  fatiada nas alturas das camadas** (`assets/js/dados/receitas.js`). Nada foi gerado ou desenhado.
- Ingredientes da receita que não dá para identificar na foto aparecem em "Também na receita":
  - Zeca Pimenteira: geleia de pimenta
  - Mega: molho gorgonzola
  - Shita Salad: queijo prato
  - Furioso, Bode's Bacon, Super Bode's, Bodes Fit, Bode's Junior: molho especial do chef
- Quando a descrição diz "acompanhado pelo molho do chef", ele aparece em "Acompanha".
- No Bull Cheddar Australiano, o crispy de bacon e a cebola caramelizada estão misturados na foto
  e foram marcados juntos.
- As descrições curtas de cada ingrediente (ex.: "Bacon frito até ficar crocante") foram escritas
  para a demonstração. Revisar com a loja.
- Se a loja fotografar cada ingrediente separado no futuro, basta trocar as fatias por essas fotos
  mantendo os mesmos dados de receita.

## Ajustes feitos no cadastro original

- **SHITA SALAD** aparece duas vezes no cardápio original (mesmo nome, descrição e preço).
  Foi cadastrado uma vez só.
- **Bairros duplicados**: "Jardim América" (duas vezes) e "Santa Lúcia" / "Sta Lúcia" (mesmo valor)
  foram mantidos uma vez cada.
- **Embalagem para viagem** (R$ 3,00) virou uma opção na finalização, em vez de um card no cardápio.
- **Combos**: o cardápio de referência não tem combos. A seção não foi criada para não inventar produtos.
- Nomes e descrições foram mantidos com a grafia original (ex.: "HONNEY", "briche", "cebole").
