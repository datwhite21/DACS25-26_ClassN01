# Script to install dependencies and run the React Frontend
$ErrorActionPreference = "Stop"

# 1. Check for node_modules directory
$NodeModulesPath = Join-Path $PSScriptRoot "node_modules"
if (-not (Test-Path $NodeModulesPath)) {
    Write-Host "[INFO] node_modules folder does not exist. Installing dependencies..." -ForegroundColor Green
    & npm.cmd install
} else {
    Write-Host "[INFO] node_modules folder is ready." -ForegroundColor Green
}

# 2. Run React development server on port 3000
Write-Host "[INFO] Starting React development server..." -ForegroundColor Green
& npm.cmd run dev
