$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
function New-LabSecret {
    $bytes = New-Object byte[] 24
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    [Convert]::ToBase64String($bytes).Replace('/','x').Replace('+','y')
}
if (!(Test-Path .env)) {
    "DB_SECRET=$(New-LabSecret)`nADMIN_SECRET=$(New-LabSecret)" | Set-Content .env -Encoding ascii
}
docker compose up -d --build
exit $LASTEXITCODE
