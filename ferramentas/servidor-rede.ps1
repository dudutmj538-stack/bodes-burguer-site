# Servidor para ver o site no CELULAR (mesma rede Wi-Fi do computador).
# Uso: powershell -ExecutionPolicy Bypass -File ferramentas/servidor-rede.ps1
# Na primeira vez o Windows pode perguntar se permite acesso à rede: escolha "Redes privadas" e permita.
# Só leitura: não tem a ferramenta de salvar recortes.
param([int]$Port = 5600, [string]$Root = (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)))
$Root = [IO.Path]::GetFullPath($Root)
. (Join-Path $PSScriptRoot 'api-clientes.ps1')
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.mp4'='video/mp4'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.png'='image/png'; '.webp'='image/webp'; '.svg'='image/svg+xml'; '.json'='application/json'; '.ico'='image/x-icon' }

$l = $null
foreach ($p in $Port..($Port + 20)) {
  try { $t = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $p); $t.Start(); $l = $t; $Port = $p; break } catch { }
}
if (-not $l) { Write-Host "Nenhuma porta livre." -ForegroundColor Red; exit 1 }

$ips = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254*' } | ForEach-Object { $_.IPAddress }
Write-Host ""
Write-Host "Site no ar para a rede. No celular (mesmo Wi-Fi), abra:" -ForegroundColor Green
foreach ($ip in $ips) { Write-Host "   http://${ip}:$Port/" -ForegroundColor Yellow }
Write-Host "Neste computador: http://localhost:$Port/" -ForegroundColor Gray
Write-Host "Para parar, feche esta janela ou aperte Ctrl+C." -ForegroundColor Gray

function Responder($s, [int]$codigo, [string]$status, [hashtable]$cab, [byte[]]$corpo, [long]$ini = 0, [long]$qtd = -1) {
  if ($qtd -lt 0) { $qtd = if ($corpo) { $corpo.Length } else { 0 } }
  $h = "HTTP/1.1 $codigo $status`r`nConnection: close`r`nCache-Control: no-store`r`nContent-Length: $qtd`r`n"
  foreach ($k in $cab.Keys) { $h += "${k}: $($cab[$k])`r`n" }
  $hb = [Text.Encoding]::ASCII.GetBytes($h + "`r`n")
  $s.Write($hb, 0, $hb.Length)
  if ($corpo -and $qtd -gt 0) { $s.Write($corpo, [int]$ini, [int]$qtd) }
}

while ($true) {
  $c = $l.AcceptTcpClient()
  try {
    $c.ReceiveTimeout = 5000
    $s = $c.GetStream()
    $r = New-Object IO.StreamReader($s, [Text.Encoding]::ASCII, $false, 8192, $true)
    $linha = $r.ReadLine()
    $range = $null
    $tamanho = 0
    while (($h = $r.ReadLine()) -and $h -ne '') {
      if ($h -match '^Range:\s*bytes=(\d*)-(\d*)') { $range = $Matches }
      if ($h -match '^Content-Length:\s*(\d+)') { $tamanho = [int]$Matches[1] }
    }
    if (-not $linha) { continue }
    $partes = $linha.Split(' ')
    $rel = [Uri]::UnescapeDataString(($partes[1].Split('?')[0]).TrimStart('/'))

    # Contas e pedidos dos clientes (o site envia o corpo só com caracteres ASCII)
    if ($partes[0] -eq 'POST' -and $rel.StartsWith('api/')) {
      $buf = New-Object char[] ([Math]::Min($tamanho, 2000000))
      $lidos = 0
      while ($lidos -lt $buf.Length) { $n = $r.Read($buf, $lidos, $buf.Length - $lidos); if ($n -le 0) { break }; $lidos += $n }
      $res = Tratar-Api $rel (New-Object string($buf, 0, $lidos))
      Responder $s $res.status 'OK' @{ 'Content-Type' = 'application/json; charset=utf-8' } ([Text.Encoding]::UTF8.GetBytes($res.corpo))
      continue
    }

    if ($rel -eq '') { $rel = 'index.html' }
    $path = [IO.Path]::GetFullPath((Join-Path $Root $rel))
    if ($path.StartsWith($Root) -and -not $path.StartsWith((Join-Path $Root 'ferramentas'), [StringComparison]::OrdinalIgnoreCase) -and -not $path.StartsWith((Join-Path $Root 'clientes'), [StringComparison]::OrdinalIgnoreCase) -and (Test-Path $path -PathType Leaf)) {
      $bytes = [IO.File]::ReadAllBytes($path)
      $ext = [IO.Path]::GetExtension($path).ToLower()
      $tipo = $(if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' })
      if ($range) {
        # Vídeo no celular (Safari) pede pedaços do arquivo
        $ini = if ($range[1]) { [long]$range[1] } else { 0 }
        $fim = if ($range[2]) { [long]$range[2] } else { $bytes.Length - 1 }
        if ($fim -ge $bytes.Length) { $fim = $bytes.Length - 1 }
        Responder $s 206 'Partial Content' @{ 'Content-Type' = $tipo; 'Accept-Ranges' = 'bytes'; 'Content-Range' = "bytes $ini-$fim/$($bytes.Length)" } $bytes $ini ($fim - $ini + 1)
      } else {
        Responder $s 200 'OK' @{ 'Content-Type' = $tipo; 'Accept-Ranges' = 'bytes' } $bytes
      }
    } else {
      Responder $s 404 'Not Found' @{ 'Content-Type' = 'text/plain' } ([Text.Encoding]::UTF8.GetBytes('Nao encontrado'))
    }
  } catch {
  } finally {
    try { $c.Close() } catch {}
  }
}
