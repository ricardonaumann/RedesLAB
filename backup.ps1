param([ValidateSet('redeslab-furb','redeslab-check')]$Project='redeslab-furb')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$Banco = 'redeslab'
$Config = Get-Content .env | Where-Object { $_ -match '^DATABASE_NAME=\w+$' }
if ($Config) { $Banco = $Config.Split('=')[1] }
$file = "$Project-$(Get-Date -Format yyyyMMdd-HHmmss).dump"
docker compose -p $Project exec -T db pg_dump -U lab -d $Banco -Fc -f "/tmp/$file"
if ($LASTEXITCODE) { throw 'Falha ao gerar backup.' }
docker compose -p $Project cp "db:/tmp/$file" "./$file"
if ($LASTEXITCODE) { throw 'Falha ao copiar backup.' }
docker compose -p $Project exec -T db unlink "/tmp/$file"
Write-Output $file
