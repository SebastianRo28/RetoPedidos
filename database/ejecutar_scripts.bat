@echo off
REM Uso: ejecutar_scripts.bat [SERVIDOR]   (por defecto .\SQLEXPRESS, autenticaci?n de Windows)
setlocal
set SERVIDOR=%~1
if "%SERVIDOR%"=="" set SERVIDOR=.\SQLEXPRESS
cd /d "%~dp0"
for %%S in (01_crear_base_datos.sql 02_crear_tablas.sql 03_datos_iniciales.sql 04_verificacion.sql) do (
  echo.
  echo ^>^>^> Ejecutando %%S en %SERVIDOR%
  sqlcmd -S "%SERVIDOR%" -E -C -b -W -f 65001 -i "%%S" || (echo ERROR en %%S & exit /b 1)
)
echo.
echo Base de datos PedidosDB lista.
endlocal
