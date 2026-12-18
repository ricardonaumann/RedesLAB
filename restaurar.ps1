param([Parameter(Mandatory)][string]$Arquivo,[ValidateSet('redeslab-furb','redeslab-check')]$Project='redeslab-furb')
$ErrorActionPreference='Stop'
$Origem = (Resolve-Path -LiteralPath $Arquivo).Path
Set-Location $PSScriptRoot
$Banco = "copia_$(Get-Date -Format yyyyMMdd_HHmmss)"
docker compose -p $Project cp "$Origem" "db:/tmp/$Banco.dump"
if ($LASTEXITCODE) { throw 'Falha ao copiar backup.' }
docker compose -p $Project exec -T db createdb -U lab $Banco
if ($LASTEXITCODE) { throw 'Falha ao criar banco separado.' }
docker compose -p $Project exec -T db pg_restore -U lab --no-owner -1 -d $Banco "/tmp/$Banco.dump"
if ($LASTEXITCODE) { throw 'Falha ao restaurar.' }
docker compose -p $Project exec -T db unlink "/tmp/$Banco.dump"
docker compose -p $Project exec -T db psql -U lab -d $Banco -c 'SELECT COUNT(*) FROM "Run";'
Write-Output "Copia restaurada em $Banco. Banco ativo preservado."
