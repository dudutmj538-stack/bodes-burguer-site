# Servidor local simples para testar o site.
# Uso: powershell -ExecutionPolicy Bypass -File ferramentas/servidor.ps1
# Se a porta 5577 estiver ocupada, usa a proxima livre e abre o navegador no endereco certo.
param([int]$Port = 5577, [string]$Root = (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)), [switch]$NaoAbrir, [switch]$Ferramentas)
$Root = [IO.Path]::GetFullPath($Root)
. (Join-Path $PSScriptRoot 'api-clientes.ps1')
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.mp4'='video/mp4'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.png'='image/png'; '.webp'='image/webp'; '.svg'='image/svg+xml'; '.json'='application/json'; '.md'='text/plain; charset=utf-8' }

# Procura uma porta livre a partir da porta pedida
$l = $null
foreach ($p in $Port..($Port + 20)) {
  $tentativa = New-Object System.Net.HttpListener
  $tentativa.Prefixes.Add("http://localhost:$p/")
  try { $tentativa.Start(); $l = $tentativa; $Port = $p; break }
  catch { $tentativa.Close(); Write-Host "Porta $p ocupada, tentando a proxima..." -ForegroundColor DarkYellow }
}
if (-not $l) { Write-Host "Nenhuma porta livre entre $Port e $($Port + 20)." -ForegroundColor Red; exit 1 }

$endereco = "http://localhost:$Port/"
Write-Host ""
Write-Host "Site no ar: $endereco" -ForegroundColor Green
Write-Host "Para parar o servidor, feche esta janela ou aperte Ctrl+C." -ForegroundColor Gray
if (-not $NaoAbrir) { Start-Process $endereco }
while ($l.IsListening) {
  $ctx = $l.GetContext()
  try {
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    # Ferramenta de recorte (só com -Ferramentas): salva PNG em assets/img/ingredientes
    if ($Ferramentas -and $ctx.Request.HttpMethod -eq 'POST' -and $rel -eq '__salvar') {
      $nome = $ctx.Request.QueryString['nome']
      if ($nome -match '^[a-z0-9-]+\.(png|webp|jpg)$') {
        $pasta = Join-Path $Root 'assets\img\ingredientes'
        New-Item -ItemType Directory -Force $pasta | Out-Null
        $ms = New-Object IO.MemoryStream
        $ctx.Request.InputStream.CopyTo($ms)
        [IO.File]::WriteAllBytes((Join-Path $pasta $nome), $ms.ToArray())
        $ctx.Response.StatusCode = 201
      } else { $ctx.Response.StatusCode = 400 }
      continue
    }
    # Contas e pedidos dos clientes (salvos em clientes/*.json)
    if ($ctx.Request.HttpMethod -eq 'POST' -and $rel.StartsWith('api/')) {
      $leitor = New-Object IO.StreamReader($ctx.Request.InputStream, [Text.Encoding]::UTF8)
      $res = Tratar-Api $rel $leitor.ReadToEnd()
      $saida = [Text.Encoding]::UTF8.GetBytes($res.corpo)
      $ctx.Response.StatusCode = $res.status
      $ctx.Response.ContentType = 'application/json; charset=utf-8'
      $ctx.Response.Headers.Add('Cache-Control', 'no-store')
      $ctx.Response.ContentLength64 = $saida.Length
      $ctx.Response.OutputStream.Write($saida, 0, $saida.Length)
      continue
    }
    if ($rel -eq '') { $rel = 'index.html' }
    $path = [IO.Path]::GetFullPath((Join-Path $Root $rel))
    # Não serve nada fora da pasta do projeto, nem os dados dos clientes
    if ($path.StartsWith($Root) -and -not $path.StartsWith((Join-Path $Root 'clientes'), [StringComparison]::OrdinalIgnoreCase) -and (Test-Path $path -PathType Leaf)) {
      $bytes = [IO.File]::ReadAllBytes($path)
      $ext = [IO.Path]::GetExtension($path).ToLower()
      $ctx.Response.ContentType = $(if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' })
      # Sem cache: cada alteração aparece ao recarregar a página
      $ctx.Response.Headers.Add('Cache-Control', 'no-store')
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else { $ctx.Response.StatusCode = 404 }
  } catch {
    # Conexão encerrada pelo navegador (comum com vídeo): segue atendendo
  } finally {
    try { $ctx.Response.Close() } catch {}
  }
}
