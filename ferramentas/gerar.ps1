# Gera uma imagem com o FLUX.1 Krea [dev] (Hugging Face Space mcp-tools/FLUX.1-Krea-dev)
# e salva em assets/img/ingredientes/gerados/<nome>.<ext>
# Uso: powershell -File ferramentas/gerar.ps1 -Nome pao-brioche-topo -Prompt "..." [-Seed 1101]
param(
  [Parameter(Mandatory = $true)][string]$Nome,
  [Parameter(Mandatory = $true)][string]$Prompt,
  [int]$Seed = 1101,
  [int]$Largura = 1344,
  [int]$Altura = 896,
  [int]$Passos = 28,
  [double]$Guia = 4.5
)
$ErrorActionPreference = 'Stop'
$base = 'https://mcp-tools-flux-1-krea-dev.hf.space/gradio_api'
$raiz = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$pasta = Join-Path $raiz 'assets\img\ingredientes\gerados'
New-Item -ItemType Directory -Force $pasta | Out-Null

$corpo = @{ data = @($Prompt, $Seed, $false, $Largura, $Altura, $Guia, $Passos) } | ConvertTo-Json -Depth 4
$resp = Invoke-RestMethod -Method Post -Uri "$base/call/infer" -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($corpo)) -TimeoutSec 60
$id = $resp.event_id
if (-not $id) { throw 'O gerador não devolveu um id de tarefa.' }

# A resposta vem em fluxo (eventos). Lê até o evento "complete" ou "error".
$texto = (Invoke-WebRequest -UseBasicParsing -Uri "$base/call/infer/$id" -TimeoutSec 600).Content
$linhas = $texto -split "`n"
$evento = ''; $dados = $null
foreach ($l in $linhas) {
  if ($l -like 'event:*') { $evento = $l.Substring(6).Trim() }
  elseif ($l -like 'data:*' -and $evento -in @('complete', 'error')) { $dados = $l.Substring(5).Trim() }
}
if ($evento -eq 'error' -or -not $dados) { throw "Falha na geração: $texto" }

$saida = $dados | ConvertFrom-Json
$img = $saida[0]
$url = if ($img.url) { $img.url } else { "$base/file=$($img.path)" }
$ext = [IO.Path]::GetExtension(($url -split '\?')[0]); if (-not $ext) { $ext = '.webp' }
$destino = Join-Path $pasta ($Nome + $ext)
Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $destino -TimeoutSec 120
Write-Output "ok $destino"
