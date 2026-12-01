# Installs the Mum2Mum skills into Claude Code (~/.claude/skills) and checks the tools they need.
# Run from this folder:  powershell -ExecutionPolicy Bypass -File install.ps1
$dest = Join-Path $HOME '.claude\skills'
New-Item -ItemType Directory -Force $dest | Out-Null
foreach ($s in Get-ChildItem (Join-Path $PSScriptRoot 'skills') -Directory) {
    $to = Join-Path $dest $s.Name
    if (Test-Path $to) { Remove-Item -Recurse -Force $to }  # replace an older copy so updates land
    Copy-Item -Recurse $s.FullName $to
    Write-Host "installed $($s.Name)"
}

Write-Host "`nChecking tools:"
$ok = $true
foreach ($t in 'node', 'npm', 'python', 'ffmpeg', 'ffprobe') {
    if (Get-Command $t -ErrorAction SilentlyContinue) { Write-Host "  ok       $t" } else { Write-Host "  MISSING  $t"; $ok = $false }
}
if (Get-Command python -ErrorAction SilentlyContinue) {
    python -c "import numpy" 2>$null
    if ($LASTEXITCODE -eq 0) { Write-Host "  ok       numpy" } else { Write-Host "  MISSING  numpy (run: python -m pip install numpy)"; $ok = $false }
    python -c "import faster_whisper" 2>$null
    if ($LASTEXITCODE -eq 0) { Write-Host "  ok       faster-whisper" } else { Write-Host "  optional faster-whisper (only for talking-head videos: python -m pip install faster-whisper)" }
}
$browsers = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', 'C:\Program Files\Microsoft\Edge\Application\msedge.exe', 'C:\Program Files\Google\Chrome\Application\chrome.exe', "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
if ($browsers | Where-Object { Test-Path $_ }) { Write-Host "  ok       Edge/Chrome" } else { Write-Host "  MISSING  Edge or Chrome"; $ok = $false }
if ($ok) { Write-Host "`nAll set. Open Claude Code and ask for a Mum2Mum video." } else { Write-Host "`nInstall what is missing (see README.md), then run this again." }
