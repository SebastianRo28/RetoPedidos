<#
.SYNOPSIS
  Crea la base de datos PedidosDB, sus tablas y datos iniciales usando sqlcmd.

.EXAMPLE
  .\ejecutar_scripts.ps1                                  # .\SQLEXPRESS con autenticación de Windows
  .\ejecutar_scripts.ps1 -Servidor "localhost"            # instancia por defecto
  .\ejecutar_scripts.ps1 -Servidor "localhost,1433" -Usuario sa -Clave "TuClave"
#>
param(
    [string]$Servidor = ".\SQLEXPRESS",
    [string]$Usuario,
    [string]$Clave
)

$ErrorActionPreference = "Stop"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path

if (-not (Get-Command sqlcmd -ErrorAction SilentlyContinue)) {
    Write-Error "No se encontró 'sqlcmd'. Instálelo con: winget install Microsoft.Sqlcmd"
}

[string[]]$auth = if ($Usuario) { "-U", $Usuario, "-P", $Clave } else { , "-E" }
$scripts = "01_crear_base_datos.sql", "02_crear_tablas.sql", "03_datos_iniciales.sql", "04_verificacion.sql"

foreach ($s in $scripts) {
    Write-Host "`n>>> Ejecutando $s en $Servidor" -ForegroundColor Cyan
    & sqlcmd -S $Servidor $auth -C -b -W -f 65001 -i (Join-Path $dir $s)
    if ($LASTEXITCODE -ne 0) { throw "Falló la ejecución de $s (código $LASTEXITCODE)." }
}

Write-Host "`nBase de datos PedidosDB lista." -ForegroundColor Green

