$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$envFile = Join-Path $root '.env'
if (-not (Test-Path $envFile)) {
  throw '.env tidak ditemukan'
}

$url = $null
Get-Content $envFile | ForEach-Object {
  if ($_ -match '^\s*DATABASE_URL=(.+)$') { $url = $Matches[1].Trim().Trim('"').Trim("'") }
}
if (-not $url) { throw 'DATABASE_URL belum ada di .env' }

$parsed = [Uri]$url
$userInfo = $parsed.UserInfo.Split(':', 2)
$env:PGPASSWORD = $userInfo[1]
$hostName = $parsed.Host
$port = if ($parsed.Port -gt 0) { $parsed.Port } else { 5432 }
$dbName = $parsed.AbsolutePath.Trim('/')

$pgDump = @(
  'C:\Program Files\PostgreSQL\18\bin\pg_dump.exe',
  'C:\Program Files\PostgreSQL\16\bin\pg_dump.exe',
  'C:\Program Files\PostgreSQL\15\bin\pg_dump.exe'
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $pgDump) { $pgDump = 'pg_dump' }

$backupDir = Join-Path $root 'backups'
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
$dump = Join-Path $backupDir 'portofolio.dump'

& $pgDump -h $hostName -p $port -U $userInfo[0] -d $dbName --no-owner --no-acl -F c -f $dump
if ($LASTEXITCODE -ne 0) { throw 'pg_dump gagal' }

Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
Write-Host "Dump siap: backups/portofolio.dump"
