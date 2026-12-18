
SET NOCOUNT ON;
USE [PedidosDB];
GO

PRINT '--- Tablas ---';
SELECT TABLE_NAME AS Tabla FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME;

PRINT '--- Migraciones registradas ---';
SELECT MigrationId, ProductVersion FROM dbo.[__EFMigrationsHistory];

PRINT '--- Usuarios ---';
SELECT Id, Email, NombreCompleto, Rol, Activo FROM dbo.Usuarios ORDER BY Id;

PRINT '--- Pedidos activos ---';
SELECT Id, NumeroPedido, Cliente, CONVERT(VARCHAR(10), Fecha, 23) AS Fecha, Total, Estado
FROM dbo.Pedidos WHERE Eliminado = 0 ORDER BY Id;

PRINT '--- Resumen por estado ---';
SELECT Estado, COUNT(*) AS Cantidad, SUM(Total) AS Monto
FROM dbo.Pedidos WHERE Eliminado = 0 GROUP BY Estado ORDER BY Estado;
GO
