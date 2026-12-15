$ErrorActionPreference = 'Stop'

Push-Location $PSScriptRoot
try {
    Write-Host '1/3 · API REST, JWT y persistencia en MySQL'
    node Backend/verificar-api.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Falló la prueba HTTP del backend.' }

    Set-Location Frontend
    Write-Host '2/3 · Pruebas automatizadas en React'
    npm.cmd test
    if ($LASTEXITCODE -ne 0) { throw 'Fallaron las pruebas del frontend.' }

    Write-Host '3/3 · Compilación de producción'
    npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación del frontend.' }
}
finally {
    Pop-Location
}

Write-Host 'Verificación de entrega completada.'
