# Deploy YAAC to the test HA via SSH/SCP. Usage: .\scripts\deploy.ps1 [-NoBuild] [-Restart] [-HaHost <host>] [-Port <ssh port>]
# -HaHost overrides HA_HOST from .env, e.g. a Tailscale machine name (yaac-home.tailnet-x.ts.net)
# or 100.x address; -Port overrides HA_SSH_PORT; the SSH user, key and config dir still come from .env.
param([switch]$NoBuild, [switch]$Restart, [string]$HaHost = "", [string]$Port = "")
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

if (-not (Test-Path .env)) { throw ".env missing (copy .env.example)" }
$cfg = @{}
Get-Content .env | Where-Object { $_ -match '^\s*[^#=]+=' } | ForEach-Object {
  $k, $v = $_ -split '=', 2; $cfg[$k.Trim()] = $v.Trim()
}
$key = $cfg.HA_SSH_KEY -replace '^~', $env:USERPROFILE
$haHostName = if ($HaHost) { $HaHost } else { $cfg.HA_HOST }
$target = "$($cfg.HA_SSH_USER)@$haHostName"
$sshPort = if ($Port) { $Port } else { $cfg.HA_SSH_PORT }
$sshOpts = @("-i", $key, "-p", $sshPort, "-o", "StrictHostKeyChecking=accept-new", "-o", "Ciphers=aes256-gcm@openssh.com")
$dest = "$($cfg.HA_CONFIG_DIR)/custom_components/yaac"

if (-not $NoBuild) {
  Push-Location frontend
  if (-not (Test-Path node_modules)) { npm install }
  npm run build
  if ($LASTEXITCODE) { throw "Frontend build failed" }
  Pop-Location
}

$pyHash = (Get-ChildItem custom_components\yaac -Recurse -Include *.py,*.json | Get-FileHash | ForEach-Object Hash) -join ''
$pyHash = [BitConverter]::ToString([Security.Cryptography.SHA1]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($pyHash)))
$stateName = if ($HaHost) { ".deploy-pyhash-" + ($HaHost -replace '[^A-Za-z0-9.-]', '_') } else { ".deploy-pyhash" }
$stateFile = Join-Path $root $stateName
$pyChanged = (-not (Test-Path $stateFile)) -or ((Get-Content $stateFile) -ne $pyHash)

# scp: replaces the target dir contents (mirror)
ssh @sshOpts $target "rm -rf '$dest' && mkdir -p '$dest'"
Get-ChildItem custom_components\yaac -Recurse -Directory -Filter __pycache__ | Remove-Item -Recurse -Force
$scpOpts = @("-i", $key, "-P", $sshPort, "-o", "Ciphers=aes256-gcm@openssh.com", "-r")
$items = Get-ChildItem custom_components\yaac | ForEach-Object FullName
scp @scpOpts @items "${target}:${dest}/"
if ($LASTEXITCODE) { throw "Upload failed" }
Write-Host "Deploy ok -> $target`:$dest"

if ($pyChanged -or $Restart) {
  $pyHash | Set-Content $stateFile
  ssh @sshOpts $target 'ha core restart'
  Write-Host 'HA restart triggered (Python changed)'
} else { Write-Host "Only the frontend changed: reload the panel in the browser" }



