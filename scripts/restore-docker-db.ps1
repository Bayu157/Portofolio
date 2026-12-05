$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$dump = Join-Path $root 'backups\portofolio.dump'
if (-not (Test-Path $dump)) {
  throw 'Jalankan dulu scripts/dump-local-db.ps1'
}

docker compose up -d db
docker compose exec db pg_isready -U postgres -d Portofolio | Out-Null

docker compose exec -T db pg_restore -U postgres -d Portofolio --clean --if-exists --no-owner --no-acl /backups/portofolio.dump
if ($LASTEXITCODE -ne 0) { throw 'pg_restore gagal' }

Write-Host 'Database Docker sudah diisi dari dump lokal.'
