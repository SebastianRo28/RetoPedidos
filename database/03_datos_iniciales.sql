
SET NOCOUNT ON;
GO

USE [PedidosDB];
GO


SET IDENTITY_INSERT dbo.Usuarios ON;

MERGE dbo.Usuarios AS destino
USING (VALUES
    (1, 'admin@pedidos.com', 'Administrador del Sistema', '$2a$11$so8C5AtLTxSPYO0A42N2muoxJQsB07eoe5DbVHt3Egoqs3clcDCpu', 'Admin'),
    (2, 'user@email.com',    'Usuario Operador',          '$2a$11$WTe0Y5uJdYee4k1s04H0B.NbIdysrkac5pP9jyeVUtUkBmt3pUUzW', 'User')
) AS origen (Id, Email, NombreCompleto, PasswordHash, Rol)
ON destino.Email = origen.Email
WHEN NOT MATCHED BY TARGET THEN
    INSERT (Id, Email, NombreCompleto, PasswordHash, Rol, Activo, FechaCreacion)
    VALUES (origen.Id, origen.Email, origen.NombreCompleto, origen.PasswordHash, origen.Rol, 1, '2025-01-01T00:00:00');

SET IDENTITY_INSERT dbo.Usuarios OFF;
GO


SET IDENTITY_INSERT dbo.Pedidos ON;

MERGE dbo.Pedidos AS destino
USING (VALUES
    (1, 'PED-001', 'Juan Perez',              '2025-01-10',   250.75, 'Registrado'),
    (2, 'PED-002', 'María Gómez',             '2025-01-12',  1320.00, 'EnProceso'),
    (3, 'PED-003', 'Comercial Andina S.A.C.', '2025-01-15',  5480.90, 'Enviado'),
    (4, 'PED-004', 'Carlos Ramírez',          '2025-01-18',    89.99, 'Entregado'),
    (5, 'PED-005', 'Lucía Fernández',         '2025-01-20',   640.50, 'Cancelado'),
    (6, 'PED-006', 'Distribuidora del Sur',   '2025-02-02', 12750.00, 'Registrado'),
    (7, 'PED-007', 'Ana Torres',              '2025-02-05',   310.25, 'EnProceso'),
    (8, 'PED-008', 'Pedro Castillo',          '2025-02-09',  1999.99, 'Entregado')
) AS origen (Id, NumeroPedido, Cliente, Fecha, Total, Estado)
ON destino.NumeroPedido = origen.NumeroPedido
WHEN NOT MATCHED BY TARGET THEN
    INSERT (Id, NumeroPedido, Cliente, Fecha, Total, Estado, Eliminado, FechaCreacion, CreadoPor)
    VALUES (origen.Id, origen.NumeroPedido, origen.Cliente, CAST(origen.Fecha AS DATETIME), origen.Total, origen.Estado, 0, '2025-01-01T00:00:00', 'seed');

SET IDENTITY_INSERT dbo.Pedidos OFF;
GO


DECLARE @maxPedidos INT = (SELECT ISNULL(MAX(Id), 0) FROM dbo.Pedidos);
DECLARE @maxUsuarios INT = (SELECT ISNULL(MAX(Id), 0) FROM dbo.Usuarios);
DBCC CHECKIDENT ('dbo.Pedidos', RESEED, @maxPedidos) WITH NO_INFOMSGS;
DBCC CHECKIDENT ('dbo.Usuarios', RESEED, @maxUsuarios) WITH NO_INFOMSGS;
GO

PRINT 'Script 03 finalizado.';
GO
