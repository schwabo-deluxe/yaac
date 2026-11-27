# Deploy YAAC to the test HA via SSH/SCP. Usage: .\scripts\deploy.ps1 [-NoBuild] [-Restart]
param([switch]$NoBuild, [switch]$Restart)
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

if (-not (Test-Path .env)) { throw ".env fehlt (siehe .env.example)" }
$cfg = @{}
Get-Content .env | Where-Object { $_ -match '^\s*[^#=]+=' } | ForEach-Object {
  $k, $v = $_ -split '=', 2; $cfg[$k.Trim()] = $v.Trim()
}
$key = $cfg.HA_SSH_KEY -replace '^~', $env:USERPROFILE
$target = "$($cfg.HA_SSH_USER)@$($cfg.HA_HOST)"
$sshOpts = @("-i", $key, "-p", $cfg.HA_SSH_PORT, "-o", "StrictHostKeyChecking=accept-new")
$dest = "$($cfg.HA_CONFIG_DIR)/custom_components/yaac"

if (-not $NoBuild) {
  Push-Location frontend
  if (-not (Test-Path node_modules)) { npm install }
  npm run build
  if ($LASTEXITCODE) { throw "Frontend-Build fehlgeschlagen" }
  Pop-Location
}

$pyHash = (Get-ChildItem custom_components\yaac -Recurse -Include *.py,*.json | Get-FileHash | ForEach-Object Hash) -join ''
$pyHash = [BitConverter]::ToString([Security.Cryptography.SHA1]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($pyHash)))
$stateFile = Join-Path $root ".deploy-pyhash"
$pyChanged = (-not (Test-Path $stateFile)) -or ((Get-Content $stateFile) -ne $pyHash)

# tar over ssh: replaces the target dir contents (mirror)
ssh @sshOpts $target "rm -rf '$dest' && mkdir -p '$dest'"
tar -C custom_components/yaac --exclude=__pycache__ -cf - . | ssh @sshOpts $target "tar -C '$dest' -xf -"
if ($LASTEXITCODE) { throw "Upload fehlgeschlagen" }
Write-Host "Deploy ok -> $target`:$dest"

if ($pyChanged -or $Restart) {
  $pyHash | Set-Content $stateFile
  if ($cfg.HA_TOKEN) {
    Invoke-RestMethod -Method Post -Uri "$($cfg.HA_URL)/api/services/homeassistant/restart" -Headers @{Authorization = "Bearer $($cfg.HA_TOKEN)"} | Out-Null
    Write-Host "HA-Neustart ausgelöst (Python geändert)"
  } else { Write-Host "Python geändert: HA bitte manuell neu starten (HA_TOKEN fehlt)" }
} else { Write-Host "Nur Frontend geändert: Panel im Browser neu laden" }
