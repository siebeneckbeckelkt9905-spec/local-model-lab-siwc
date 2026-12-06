$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$app = Join-Path $PSScriptRoot 'release-v0.3.1\Local-Model-Lab-Portable-0.3.1.exe'
if (-not (Test-Path -LiteralPath $app)) { throw '请先运行 install.ps1 构建应用。' }
Start-Process -FilePath $app
