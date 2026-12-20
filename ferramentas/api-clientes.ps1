# API simples de contas e pedidos, usada pelos servidores locais (servidor.ps1 e servidor-rede.ps1).
# Grava em clientes/contas.json e clientes/pedidos.json (pasta que os servidores NÃO publicam).
#
# Cada conta é identificada pelo celular e protegida por uma senha de 4 números (guardada só como hash).
# Ao entrar, o servidor devolve um "token" que o navegador guarda para continuar logado.
#
#   POST /api/entrar   { telefone, senha, nome?, email? }  -> { token, conta }  (cria a conta se vier o nome)
#   POST /api/conta    { telefone, token }                 -> { conta }
#   POST /api/salvar   { telefone, token, contaTexto }     -> { ok }   (contaTexto = JSON da conta, em texto)
#   POST /api/sair     { telefone, token }                 -> { ok }
#   POST /api/pedido   { pedido }                          -> { ok }   (registro de todos os pedidos enviados)

$script:PastaClientes = Join-Path $Root 'clientes'
$script:ArqContas = Join-Path $script:PastaClientes 'contas.json'
$script:ArqPedidos = Join-Path $script:PastaClientes 'pedidos.json'

function Ler-Json([string]$arq) {
  if (-not (Test-Path $arq)) { return $null }
  $t = [IO.File]::ReadAllText($arq, [Text.Encoding]::UTF8)
  if (-not $t.Trim()) { return $null }
  # ForEach-Object desembrulha listas: o PowerShell 5 devolve um array JSON como um item só
  return ($t | ConvertFrom-Json) | ForEach-Object { $_ }
}
# Listas viram JSON item por item: o PowerShell 5 embrulha listas ("value"/"Count") se converter de uma vez
function Para-Json($obj) {
  if ($obj -is [System.Collections.IEnumerable] -and $obj -isnot [string]) {
    return '[' + ((@($obj) | Where-Object { $null -ne $_ } | ForEach-Object { ConvertTo-Json -InputObject $_ -Depth 6 -Compress }) -join ',') + ']'
  }
  return (ConvertTo-Json -InputObject $obj -Depth 6 -Compress)
}
function Gravar-Json([string]$arq, $obj) {
  New-Item -ItemType Directory -Force $script:PastaClientes | Out-Null
  $tmp = "$arq.tmp"
  [IO.File]::WriteAllText($tmp, (Para-Json $obj), (New-Object Text.UTF8Encoding($false)))
  Move-Item -Force $tmp $arq
}
function Hash-Senha([string]$tel, [string]$senha) {
  $sha = [Security.Cryptography.SHA256]::Create()
  $b = $sha.ComputeHash([Text.Encoding]::UTF8.GetBytes("bodes:${tel}:${senha}"))
  return ([BitConverter]::ToString($b) -replace '-', '').ToLower()
}
function Contas() {
  $c = Ler-Json $script:ArqContas
  if (-not $c) { $c = [pscustomobject]@{} }
  return $c
}
function Conta-Publica($reg) {
  # "dados" é o JSON da conta como o site enviou (texto), devolvido sem mexer
  return $reg.dados
}
function Token-Valido($reg, [string]$token) {
  return $token -and ($reg.tokens -contains $token)
}

# Devolve @{ status = 200; corpo = '{...}' }
function Tratar-Api([string]$rota, [string]$corpo) {
  try { $d = $corpo | ConvertFrom-Json } catch { return @{ status = 400; corpo = '{"erro":"JSON invalido"}' } }
  $tel = (([string]$d.telefone) -replace '\D', '')
  $contas = Contas
  $reg = if ($tel) { $contas.PSObject.Properties[$tel] } else { $null }
  $reg = if ($reg) { $reg.Value } else { $null }

  switch ($rota) {
    'api/entrar' {
      $senha = ([string]$d.senha) -replace '\D', ''
      if ($tel.Length -lt 10 -or $senha.Length -ne 4) { return @{ status = 400; corpo = '{"erro":"Celular ou senha invalidos"}' } }
      $hash = Hash-Senha $tel $senha
      if ($reg) {
        # Senha destravada pela loja (resetar-senha.ps1): a senha digitada agora vira a nova senha
        if (-not $reg.senha) { $reg.senha = $hash }
        if ($reg.senha -ne $hash) { return @{ status = 401; corpo = '{"erro":"Senha errada para este celular"}' } }
      } else {
        if (-not ([string]$d.nome).Trim()) { return @{ status = 404; corpo = '{"erro":"Conta nao encontrada","precisaNome":true}' } }
        $dados = [pscustomobject]@{ nome = ([string]$d.nome).Trim(); telefone = [string]$d.telefoneExibicao; email = [string]$d.email; promocoes = [bool]$d.promocoes; enderecos = @(); pedidos = @(); criadaEm = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() }
        $reg = [pscustomobject]@{ senha = $hash; tokens = @(); dados = ($dados | ConvertTo-Json -Depth 6 -Compress) }
        $contas | Add-Member -NotePropertyName $tel -NotePropertyValue $reg -Force
      }
      $token = [guid]::NewGuid().ToString('N')
      $reg.tokens = @(@($reg.tokens) + $token | Select-Object -Last 8)
      Gravar-Json $script:ArqContas $contas
      return @{ status = 200; corpo = "{""token"":""$token"",""conta"":$($reg.dados)}" }
    }
    'api/conta' {
      if (-not $reg -or -not (Token-Valido $reg ([string]$d.token))) { return @{ status = 401; corpo = '{"erro":"Sessao expirada"}' } }
      return @{ status = 200; corpo = "{""conta"":$($reg.dados)}" }
    }
    'api/salvar' {
      if (-not $reg -or -not (Token-Valido $reg ([string]$d.token))) { return @{ status = 401; corpo = '{"erro":"Sessao expirada"}' } }
      # A conta chega como texto JSON e é guardada como veio (sem reconverter)
      $texto = [string]$d.contaTexto
      if (-not $texto.StartsWith('{')) { return @{ status = 400; corpo = '{"erro":"Sem dados"}' } }
      try { $null = $texto | ConvertFrom-Json } catch { return @{ status = 400; corpo = '{"erro":"Conta invalida"}' } }
      $reg.dados = $texto
      Gravar-Json $script:ArqContas $contas
      return @{ status = 200; corpo = '{"ok":true}' }
    }
    'api/sair' {
      if ($reg) { $reg.tokens = @(@($reg.tokens) | Where-Object { $_ -ne [string]$d.token }); Gravar-Json $script:ArqContas $contas }
      return @{ status = 200; corpo = '{"ok":true}' }
    }
    'api/pedido' {
      if (-not $d.pedido) { return @{ status = 400; corpo = '{"erro":"Sem pedido"}' } }
      $lista = @(Ler-Json $script:ArqPedidos)
      # Dados de controle da loja: código único, status e hora em que chegou
      $p = $d.pedido
      $p | Add-Member -NotePropertyName id -NotePropertyValue ([guid]::NewGuid().ToString('N').Substring(0, 12)) -Force
      $p | Add-Member -NotePropertyName status -NotePropertyValue 'novo' -Force
      $p | Add-Member -NotePropertyName recebidoEm -NotePropertyValue ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) -Force
      $lista = @($lista | Where-Object { $_ }) + $p
      Gravar-Json $script:ArqPedidos $lista
      return @{ status = 200; corpo = '{"ok":true}' }
    }
  }
  if ($rota.StartsWith('api/loja/')) { return Tratar-Loja $rota $d }
  return @{ status = 404; corpo = '{"erro":"Rota desconhecida"}' }
}

# ================= Painel do vendedor =================
# clientes/loja.json = { senha: hash, tokens: [] }. No primeiro acesso, a loja cria a senha.
$script:ArqLoja = Join-Path $script:PastaClientes 'loja.json'
$script:StatusValidos = @('novo', 'preparo', 'saiu', 'pronto', 'concluido', 'cancelado')

function Loja() {
  $l = Ler-Json $script:ArqLoja
  if (-not $l) { $l = [pscustomobject]@{ senha = ''; tokens = @() } }
  return $l
}
function Hash-Loja([string]$senha) { return Hash-Senha 'loja' $senha }

function Tratar-Loja([string]$rota, $d) {
  $loja = Loja
  $token = [string]$d.token
  $logado = $token -and (@($loja.tokens) -contains $token)
  switch ($rota) {
    'api/loja/estado' { return @{ status = 200; corpo = "{""temSenha"":$(if ($loja.senha) { 'true' } else { 'false' }),""logado"":$(if ($logado) { 'true' } else { 'false' })}" } }
    'api/loja/entrar' {
      $senha = [string]$d.senha
      if ($senha.Length -lt 6) { return @{ status = 400; corpo = '{"erro":"A senha da loja tem pelo menos 6 caracteres"}' } }
      if (-not $loja.senha) { $loja.senha = Hash-Loja $senha }   # primeiro acesso: cria a senha
      elseif ($loja.senha -ne (Hash-Loja $senha)) { return @{ status = 401; corpo = '{"erro":"Senha da loja errada"}' } }
      $novo = [guid]::NewGuid().ToString('N')
      $loja.tokens = @(@($loja.tokens) + $novo | Select-Object -Last 10)
      Gravar-Json $script:ArqLoja $loja
      return @{ status = 200; corpo = "{""token"":""$novo""}" }
    }
    'api/loja/sair' {
      $loja.tokens = @(@($loja.tokens) | Where-Object { $_ -ne $token })
      Gravar-Json $script:ArqLoja $loja
      return @{ status = 200; corpo = '{"ok":true}' }
    }
  }
  if (-not $logado) { return @{ status = 401; corpo = '{"erro":"Entre com a senha da loja"}' } }
  switch ($rota) {
    'api/loja/pedidos' {
      $lista = @(Ler-Json $script:ArqPedidos | Where-Object { $_ })
      $mudou = $false
      foreach ($p in $lista) {
        # Pedidos antigos (antes do painel) ganham código e status
        if (-not $p.id) { $p | Add-Member -NotePropertyName id -NotePropertyValue ([guid]::NewGuid().ToString('N').Substring(0, 12)) -Force; $mudou = $true }
        if (-not $p.status) { $p | Add-Member -NotePropertyName status -NotePropertyValue 'concluido' -Force; $mudou = $true }
      }
      if ($mudou) { Gravar-Json $script:ArqPedidos $lista }
      return @{ status = 200; corpo = "{""pedidos"":$(Para-Json @($lista))}" }
    }
    # Clientes: contas do site + quem já fez pedido (agrupados pelo celular)
    'api/loja/clientes' {
      $mapa = @{}
      $contas = Contas
      foreach ($pr in $contas.PSObject.Properties) {
        try { $c = $pr.Value.dados | ConvertFrom-Json } catch { continue }
        $mapa[$pr.Name] = [ordered]@{ nome = [string]$c.nome; telefone = [string]$c.telefone; conta = $true; promocoes = [bool]$c.promocoes; pedidos = 0; total = 0; ultimo = 0; bairro = '' }
        $end = @($c.enderecos) | Select-Object -First 1
        if ($end) { $mapa[$pr.Name].bairro = [string]$end.bairro }
      }
      foreach ($p in @(Ler-Json $script:ArqPedidos | Where-Object { $_ })) {
        if ($p.status -eq 'cancelado') { continue }
        $tel = ([string]$p.telefone) -replace '\D', ''
        if ($tel.Length -lt 10) { continue }
        if (-not $mapa.ContainsKey($tel)) { $mapa[$tel] = [ordered]@{ nome = [string]$p.cliente; telefone = [string]$p.telefone; conta = $false; promocoes = $false; pedidos = 0; total = 0; ultimo = 0; bairro = '' } }
        $m = $mapa[$tel]
        $m.pedidos++
        $m.total += [double]$p.total
        $quando = [double]$(if ($p.recebidoEm) { $p.recebidoEm } else { $p.data })
        if ($quando -gt $m.ultimo) { $m.ultimo = $quando; if ($p.bairro) { $m.bairro = [string]$p.bairro } }
        if (-not $m.nome) { $m.nome = [string]$p.cliente }
      }
      $lista = @($mapa.Values | ForEach-Object { [pscustomobject]$_ })
      return @{ status = 200; corpo = "{""clientes"":$(Para-Json $lista)}" }
    }
    # Pedido feito no balcão (painel): entra direto na lista, já com status escolhido
    'api/loja/pedido-manual' {
      if (-not $d.pedido) { return @{ status = 400; corpo = '{"erro":"Sem pedido"}' } }
      $p = $d.pedido
      $st = [string]$p.status
      if ($script:StatusValidos -notcontains $st) { $st = 'preparo' }
      $p | Add-Member -NotePropertyName id -NotePropertyValue ([guid]::NewGuid().ToString('N').Substring(0, 12)) -Force
      $p | Add-Member -NotePropertyName status -NotePropertyValue $st -Force
      $p | Add-Member -NotePropertyName origem -NotePropertyValue 'balcao' -Force
      $p | Add-Member -NotePropertyName recebidoEm -NotePropertyValue ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) -Force
      $lista = @(Ler-Json $script:ArqPedidos | Where-Object { $_ }) + $p
      Gravar-Json $script:ArqPedidos $lista
      return @{ status = 200; corpo = "{""ok"":true,""id"":""$($p.id)""}" }
    }
    # Cardápio da loja: mudanças sobre o cardápio do site (preço, esgotado, novos, removidos).
    # Guarda em clientes/cardapio-loja.json e gera assets/js/dados/cardapio-loja.js, lido pelo site.
    'api/loja/cardapio' {
      $texto = [string]$d.dadosTexto
      if (-not $texto.StartsWith('{')) { return @{ status = 400; corpo = '{"erro":"Sem dados"}' } }
      try { $null = $texto | ConvertFrom-Json } catch { return @{ status = 400; corpo = '{"erro":"Cardapio invalido"}' } }
      New-Item -ItemType Directory -Force $script:PastaClientes | Out-Null
      $utf8 = New-Object Text.UTF8Encoding($false)
      [IO.File]::WriteAllText((Join-Path $script:PastaClientes 'cardapio-loja.json'), $texto, $utf8)
      $js = "/* Gerado pelo painel da loja (não editar à mão). */`nwindow.Site = window.Site || {};`nwindow.Site.cardapioLoja = $texto;`n"
      $arqJs = Join-Path $Root 'assets\js\dados\cardapio-loja.js'
      [IO.File]::WriteAllText("$arqJs.tmp", $js, $utf8)
      Move-Item -Force "$arqJs.tmp" $arqJs
      return @{ status = 200; corpo = '{"ok":true}' }
    }
    # Foto de produto enviada pelo painel (JPEG em base64, já reduzida no navegador)
    'api/loja/foto' {
      $nome = ([string]$d.nome) -replace '[^a-z0-9-]', ''
      if (-not $nome) { return @{ status = 400; corpo = '{"erro":"Nome invalido"}' } }
      try { $bytes = [Convert]::FromBase64String(([string]$d.base64)) } catch { return @{ status = 400; corpo = '{"erro":"Imagem invalida"}' } }
      if ($bytes.Length -lt 100 -or $bytes.Length -gt 3MB -or $bytes[0] -ne 0xFF -or $bytes[1] -ne 0xD8) { return @{ status = 400; corpo = '{"erro":"Envie uma imagem JPG"}' } }
      $rel = "assets/img/produtos/loja-$nome.jpg"
      [IO.File]::WriteAllBytes((Join-Path $Root ($rel -replace '/', '\')), $bytes)
      return @{ status = 200; corpo = "{""foto"":""$rel""}" }
    }
    # Alterar um pedido já feito: itens (mais um ingrediente, mais um lanche...) e pagamento recebido
    'api/loja/atualizar' {
      $permitidos = @('itens', 'subtotal', 'taxa', 'embalagem', 'embalagemValor', 'total', 'pagamentos', 'pagamento', 'recebido', 'troco', 'pago', 'obs', 'cliente', 'telefone', 'tipo', 'bairro', 'endereco')
      if (-not $d.campos) { return @{ status = 400; corpo = '{"erro":"Sem dados"}' } }
      $lista = @(Ler-Json $script:ArqPedidos | Where-Object { $_ })
      $p = $lista | Where-Object { $_.id -eq [string]$d.id } | Select-Object -First 1
      if (-not $p) { return @{ status = 404; corpo = '{"erro":"Pedido nao encontrado"}' } }
      foreach ($c in $d.campos.PSObject.Properties) {
        if ($permitidos -contains $c.Name) { $p | Add-Member -NotePropertyName $c.Name -NotePropertyValue $c.Value -Force }
      }
      $p | Add-Member -NotePropertyName atualizadoEm -NotePropertyValue ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) -Force
      Gravar-Json $script:ArqPedidos $lista
      return @{ status = 200; corpo = '{"ok":true}' }
    }
    # Relatório de vendas de um período (de/até em milissegundos)
    'api/loja/vendas' {
      $de = [double]$d.de; $ate = [double]$d.ate
      if ($de -le 0 -or $ate -lt $de) { return @{ status = 400; corpo = '{"erro":"Periodo invalido"}' } }
      $lista = @(Ler-Json $script:ArqPedidos | Where-Object { $_ } | Where-Object { $q = [double]$(if ($_.recebidoEm) { $_.recebidoEm } else { $_.data }); $q -ge $de -and $q -le $ate })
      return @{ status = 200; corpo = "{""pedidos"":$(Para-Json @($lista))}" }
    }
    # WhatsApp automático (Evolution) só existe no site online
    'api/loja/whats' { return @{ status = 200; corpo = '{"configurado":false}' } }
    'api/loja/status' {
      $st = [string]$d.status
      if ($script:StatusValidos -notcontains $st) { return @{ status = 400; corpo = '{"erro":"Status invalido"}' } }
      $lista = @(Ler-Json $script:ArqPedidos | Where-Object { $_ })
      $p = $lista | Where-Object { $_.id -eq [string]$d.id } | Select-Object -First 1
      if (-not $p) { return @{ status = 404; corpo = '{"erro":"Pedido nao encontrado"}' } }
      $p.status = $st
      $p | Add-Member -NotePropertyName atualizadoEm -NotePropertyValue ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) -Force
      Gravar-Json $script:ArqPedidos $lista
      return @{ status = 200; corpo = '{"ok":true}' }
    }
  }
  return @{ status = 404; corpo = '{"erro":"Rota desconhecida"}' }
}
