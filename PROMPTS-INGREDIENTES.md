# Imagens dos ingredientes (geração por IA)

Cada lanche do site é desmontado em camadas, e **cada camada é uma imagem própria**.
Abaixo está um prompt por ingrediente, tirado só das descrições oficiais do cardápio.
Nenhum ingrediente fora das receitas.

## Como gerar

1. Use o **Adobe Firefly** (Texto para imagem) ou o gerador de imagens do **ChatGPT**.
2. Para todas ficarem com a mesma luz e o mesmo ângulo:
   - gere primeiro o `pao-brioche-topo`;
   - nas próximas, use essa imagem como **referência de estilo** (no Firefly: "Referência > Estilo").
3. Proporção **3:2 (horizontal)**, a maior resolução disponível (de preferência 2048 px de largura).
4. Fundo **preto puro**. Eu recorto o fundo aqui, no seu computador.
5. Salve cada imagem com o **nome do arquivo indicado**, em JPG ou PNG, na pasta:
   `assets/img/ingredientes/gerados/`
6. Se o resultado vier com algo a mais (tomate, picles, gergelim, mão, prato), gere de novo.
   Cada imagem deve ter **só aquele ingrediente**.

## Estilo comum (já está incluído em cada prompt)

> professional advertising food photography, single ingredient floating in mid-air, centered,
> side view from a slightly elevated angle (about 15 degrees), soft warm key light from the left,
> subtle rim light, pure black background (#000000), no shadow on the ground, ultra sharp,
> realistic texture, the ingredient fills about 80% of the image width, nothing else in the frame,
> no text, no plate, no hands

## Prompts

### Pães

**`pao-brioche-topo`**: brioche hamburger bun, top half only, glossy golden-brown dome, NO sesame seeds, soft buttery brioche, cut side facing down. + estilo comum

**`pao-brioche-base`**: brioche hamburger bun, bottom half only, cut side facing up showing soft pale toasted crumb, golden-brown sides, NO sesame seeds. + estilo comum

**`pao-australiano-topo`**: Australian-style dark brown hamburger bun (pão australiano), top half only, dark cocoa-brown crust lightly dusted with cornmeal, cut side facing down. + estilo comum

**`pao-australiano-base`**: Australian-style dark brown hamburger bun (pão australiano), bottom half only, cut side facing up showing the crumb. + estilo comum

### Carnes

**`contra-file`**: one thick handmade grilled beef burger patty, 150 g, sirloin (contra-filé), juicy, seared crust on the edges, round. + estilo comum

**`costela`**: one thick grilled beef short rib burger patty, 150 g, dark caramelized crust, juicy, round. + estilo comum

**`frango`**: one grilled seasoned chicken breast fillet, 150 g, flattened for a burger, golden grill marks, herbs and spices visible. + estilo comum

### Queijos

**`queijo-prato`**: one square slice of mild yellow Brazilian queijo prato cheese, softly melting and draping, pale yellow color. + estilo comum

**`cheddar`**: one slice of orange cheddar cheese, melting and draping softly. + estilo comum

**`queijo-brie`**: slices of brie cheese with white bloomy rind and creamy interior, arranged flat as a burger layer, slightly melting. + estilo comum

**`queijos-4`**: (não precisa gerar; o site reaproveita `queijo-prato`)

### Bacon e crocantes

**`crispy-bacon`**: crispy chopped bacon pieces (bacon crumbles), golden and crunchy, arranged as a flat round burger layer. + estilo comum

**`bacon`**: three crispy fried bacon strips, wavy, arranged side by side as a burger layer. + estilo comum

**`cebola-bacon-crisps`**: mix of crispy fried onion strings and crispy bacon bits, arranged as a flat round burger layer. + estilo comum

**`onion-rings`**: four golden breaded deep-fried onion rings, arranged flat side by side as a burger layer. + estilo comum

### Molhos e coberturas

**`molho-gorgonzola`**: a round layer of thick creamy white gorgonzola cheese sauce with small blue-veined cheese pieces, glossy, spread like a burger sauce layer. + estilo comum

**`barbecue`**: a round layer of glossy dark brown barbecue sauce, thick, dripping slightly at the edges. + estilo comum

**`geleia-pimenta`**: a round layer of glossy red pepper jelly (geleia de pimenta) with visible small red pepper flakes, spread like a burger sauce layer. + estilo comum

**`mel`**: a thin flat drizzle of golden honey forming a round layer, glossy and translucent. + estilo comum

### Vegetais e cogumelos

**`alface-americana`**: a few crisp fresh iceberg lettuce leaves (alface americana), light green, arranged flat as a burger layer. + estilo comum

**`rucula`**: a handful of fresh arugula (rúcula) leaves, dark green, arranged flat as a burger layer. + estilo comum

**`cebola-roxa`**: thin raw red onion rings, purple, several rings slightly overlapping as a flat burger layer. + estilo comum

**`cebola-caramelizada`**: a round layer of soft caramelized onions, golden brown and glossy. + estilo comum

**`shitake`**: sautéed sliced shiitake mushrooms, brown caps, arranged as a flat round burger layer. + estilo comum

## Ingredientes que não viram imagem

**Molho especial do chef.** O cardápio não diz como ele é (cor, textura). Para não inventar, ele aparece
só com nome e descrição, sem imagem. Se a loja disser como é o molho, gero o prompt dele também.

## Que lanche usa cada imagem

| Lanche | Camadas (de cima para baixo) |
|---|---|
| Bacon Gorgonzola | pao-brioche-topo, crispy-bacon, molho-gorgonzola, queijo-prato, contra-file, pao-brioche-base |
| Honney Brie Green | pao-brioche-topo, mel, rucula, crispy-bacon, queijo-brie, contra-file, pao-brioche-base |
| Zeca Pimenteira | pao-brioche-topo, geleia-pimenta, cebola-bacon-crisps, queijo-prato, contra-file, pao-brioche-base |
| Cheddar Bacon | pao-brioche-topo, crispy-bacon, cheddar, contra-file, pao-brioche-base |
| Bull Cheddar Australiano | pao-australiano-topo, cebola-caramelizada, crispy-bacon, cheddar, contra-file, pao-australiano-base |
| Mega | pao-brioche-topo, molho-gorgonzola, crispy-bacon, queijo-prato, contra-file, cebola-roxa, alface-americana, pao-brioche-base |
| Furioso | pao-brioche-topo, barbecue, onion-rings, queijo-prato, costela, pao-brioche-base |
| Hidropônico Bacon | pao-brioche-topo, crispy-bacon, queijo-prato, contra-file, cebola-roxa, alface-americana, pao-brioche-base |
| Bode's Bacon | pao-brioche-topo, crispy-bacon, queijo-prato, contra-file, pao-brioche-base |
| Bode's Hidropônico | pao-brioche-topo, queijo-prato, contra-file, cebola-roxa, alface-americana, pao-brioche-base |
| Shita Salad | pao-brioche-topo, shitake, queijo-prato, cebola-roxa, alface-americana, pao-brioche-base |
| Super Bode's | pao-brioche-topo, bacon, queijo-prato + contra-file (4 vezes), pao-brioche-base |
| Bodes Fit | pao-brioche-topo, cebola-roxa, alface-americana, frango, pao-brioche-base |
| Bode's Junior | pao-brioche-topo, queijo-prato, contra-file, pao-brioche-base |

A ordem das camadas segue a descrição e a montagem que aparece nas fotos da loja.
Se a loja montar em outra ordem, é só me dizer que eu ajusto.
