$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$hibaNodeDir = 'C:\Users\91800\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin'
$hibaPnpm = 'C:\Users\91800\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\fallback\pnpm.cmd'
if (-not (Test-Path -LiteralPath $hibaPnpm)) { throw 'The bundled package manager is unavailable. Install Node.js 24 and pnpm, then run pnpm install in this folder.' }
$env:PATH = "$hibaNodeDir;$env:PATH"
& $hibaPnpm install
if ($LASTEXITCODE -ne 0) { throw 'Package installation failed. Please share the error text (not any passwords or keys).' }
Write-Host 'Hiba packages installed. Return to Codex and say installed.'
