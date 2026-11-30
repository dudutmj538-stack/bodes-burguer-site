# Destrava a senha de um cliente que esqueceu: a próxima senha de 4 números
# que ele digitar ao entrar vira a nova senha. Endereços e pedidos continuam salvos.
# Uso (no computador da loja):
#   powershell -ExecutionPolicy Bypass -File ferramentas/resetar-senha.ps1 -Celular "(24) 9 9999-0000"
param([Parameter(Mandatory = $true)][string]$Celular)
$arq = Join-Path (Split-Path -Parent $PSScriptRoot) 'clientes\contas.json'
if (-not (Test-Path $arq)) { Write-Host 'Nenhuma conta salva ainda.' -ForegroundColor Yellow; exit 1 }
$tel = $Celular -replace '\D', ''
$contas = [IO.File]::ReadAllText($arq, [Text.Encoding]::UTF8) | ConvertFrom-Json
$reg = $contas.PSObject.Properties[$tel]
if (-not $reg) { Write-Host "Não existe conta com o celular $Celular." -ForegroundColor Yellow; exit 1 }
$reg.Value.senha = ''
$reg.Value.tokens = @()
[IO.File]::WriteAllText($arq, (ConvertTo-Json -InputObject $contas -Depth 6 -Compress), (New-Object Text.UTF8Encoding($false)))
Write-Host "Senha destravada. Na próxima vez que o cliente entrar, os 4 números digitados viram a nova senha." -ForegroundColor Green
