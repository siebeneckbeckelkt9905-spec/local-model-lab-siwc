$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$commit = '0a36fefeb913055c8c7a1a29b63d82b96b2e841a'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw '请安装 Node.js 22.12 或更高版本。' }
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw '请安装 Git。' }
if (-not (Test-Path -LiteralPath '.devkit/.git')) { git clone https://github.com/openai/sign-in-with-chatgpt-devkit.git .devkit }
if ((git -C .devkit status --porcelain) -and (git -C .devkit rev-parse HEAD).Trim() -ne $commit) { throw '本地 DevKit 有未提交修改，请先自行处理。' }
git -C .devkit fetch origin $commit
git -C .devkit checkout --detach $commit
if ((git -C .devkit rev-parse HEAD).Trim() -ne $commit) { throw 'DevKit 版本校验失败。' }
npm ci --prefix .devkit
npm install
npm run dist:win
Write-Host '构建完成：release-v0.3.1 中有安装版与便携版。'
