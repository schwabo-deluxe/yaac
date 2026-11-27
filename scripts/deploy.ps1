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
$sshOpts = @("-i", $key, "-p", $cfg.HA_SSH_PORT, "-o", "StrictHostKeyChecking=accept-new", "-o", "Ciphers=aes256-gcm@openssh.com")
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

# scp: replaces the target dir contents (mirror)
ssh @sshOpts $target "rm -rf '$dest' && mkdir -p '$dest'"
Get-ChildItem custom_components\yaac -Recurse -Directory -Filter __pycache__ | Remove-Item -Recurse -Force
$scpOpts = @("-i", $key, "-P", $cfg.HA_SSH_PORT, "-o", "Ciphers=aes256-gcm@openssh.com", "-r")
$items = Get-ChildItem custom_components\yaac | ForEach-Object FullName
scp @scpOpts @items "${target}:${dest}/"
if ($LASTEXITCODE) { throw "Upload fehlgeschlagen" }
Write-Host "Deploy ok -> $target`:$dest"

if ($pyChanged -or $Restart) {
  $pyHash | Set-Content $stateFile
  ssh @sshOpts $target 'ha core restart'
  Write-Host 'HA-Neustart ausgeloest (Python geaendert)'
} else { Write-Host "Nur Frontend geÃ¤ndert: Panel im Browser neu laden" }



