IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261218124808_InitialCreate'
)
BEGIN
    CREATE TABLE [Pedidos] (
        [Id] int NOT NULL IDENTITY,
        [NumeroPedido] varchar(50) NOT NULL,
        [Cliente] varchar(150) NOT NULL,
        [Fecha] datetime NOT NULL,
        [Total] decimal(10,2) NOT NULL,
        [Estado] varchar(50) NOT NULL,
        [Eliminado] bit NOT NULL DEFAULT CAST(0 AS bit),
        [FechaEliminacion] datetime2 NULL,
        [EliminadoPor] varchar(150) NULL,
        [FechaCreacion] datetime2 NOT NULL DEFAULT (SYSUTCDATETIME()),
        [CreadoPor] varchar(150) NULL,
        [FechaModificacion] datetime2 NULL,
        [ModificadoPor] varchar(150) NULL,
        CONSTRAINT [PK_Pedidos] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_Pedidos_Estado] CHECK ([Estado] IN ('Registrado', 'EnProceso', 'Enviado', 'Entregado', 'Cancelado')),
        CONSTRAINT [CK_Pedidos_Total_Positivo] CHECK ([Total] > 0)
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261218124808_InitialCreate'
)
BEGIN
    CREATE TABLE [Usuarios] (
        [Id] int NOT NULL IDENTITY,
        [Email] varchar(150) NOT NULL,
        [NombreCompleto] varchar(150) NOT NULL,
        [PasswordHash] varchar(255) NOT NULL,
        [Rol] varchar(20) NOT NULL,
        [Activo] bit NOT NULL DEFAULT CAST(1 AS bit),
        [FechaCreacion] datetime2 NOT NULL DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT [PK_Usuarios] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261218124808_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Cliente', N'CreadoPor', N'EliminadoPor', N'Estado', N'Fecha', N'FechaCreacion', N'FechaEliminacion', N'FechaModificacion', N'ModificadoPor', N'NumeroPedido', N'Total') AND [object_id] = OBJECT_ID(N'[Pedidos]'))
        SET IDENTITY_INSERT [Pedidos] ON;
    EXEC(N'INSERT INTO [Pedidos] ([Id], [Cliente], [CreadoPor], [EliminadoPor], [Estado], [Fecha], [FechaCreacion], [FechaEliminacion], [FechaModificacion], [ModificadoPor], [NumeroPedido], [Total])
    VALUES (1, ''Juan Perez'', ''seed'', NULL, ''Registrado'', ''2025-01-10T00:00:00.000'', ''2025-01-01T00:00:00.0000000Z'', NULL, NULL, NULL, ''PED-001'', 250.75),
    (2, ''María Gómez'', ''seed'', NULL, ''EnProceso'', ''2025-01-12T00:00:00.000'', ''2025-01-01T00:00:00.0000000Z'', NULL, NULL, NULL, ''PED-002'', 1320.0),
    (3, ''Comercial Andina S.A.C.'', ''seed'', NULL, ''Enviado'', ''2025-01-15T00:00:00.000'', ''2025-01-01T00:00:00.0000000Z'', NULL, NULL, NULL, ''PED-003'', 5480.9),
    (4, ''Carlos Ramírez'', ''seed'', NULL, ''Entregado'', ''2025-01-18T00:00:00.000'', ''2025-01-01T00:00:00.0000000Z'', NULL, NULL, NULL, ''PED-004'', 89.99),
    (5, ''Lucía Fernández'', ''seed'', NULL, ''Cancelado'', ''2025-01-20T00:00:00.000'', ''2025-01-01T00:00:00.0000000Z'', NULL, NULL, NULL, ''PED-005'', 640.5),
    (6, ''Distribuidora del Sur'', ''seed'', NULL, ''Registrado'', ''2025-02-02T00:00:00.000'', ''2025-01-01T00:00:00.0000000Z'', NULL, NULL, NULL, ''PED-006'', 12750.0),
    (7, ''Ana Torres'', ''seed'', NULL, ''EnProceso'', ''2025-02-05T00:00:00.000'', ''2025-01-01T00:00:00.0000000Z'', NULL, NULL, NULL, ''PED-007'', 310.25),
    (8, ''Pedro Castillo'', ''seed'', NULL, ''Entregado'', ''2025-02-09T00:00:00.000'', ''2025-01-01T00:00:00.0000000Z'', NULL, NULL, NULL, ''PED-008'', 1999.99)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Cliente', N'CreadoPor', N'EliminadoPor', N'Estado', N'Fecha', N'FechaCreacion', N'FechaEliminacion', N'FechaModificacion', N'ModificadoPor', N'NumeroPedido', N'Total') AND [object_id] = OBJECT_ID(N'[Pedidos]'))
        SET IDENTITY_INSERT [Pedidos] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261218124808_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Activo', N'Email', N'FechaCreacion', N'NombreCompleto', N'PasswordHash', N'Rol') AND [object_id] = OBJECT_ID(N'[Usuarios]'))
        SET IDENTITY_INSERT [Usuarios] ON;
    EXEC(N'INSERT INTO [Usuarios] ([Id], [Activo], [Email], [FechaCreacion], [NombreCompleto], [PasswordHash], [Rol])
    VALUES (1, CAST(1 AS bit), ''admin@pedidos.com'', ''2025-01-01T00:00:00.0000000Z'', ''Administrador del Sistema'', ''$2a$11$so8C5AtLTxSPYO0A42N2muoxJQsB07eoe5DbVHt3Egoqs3clcDCpu'', ''Admin''),
    (2, CAST(1 AS bit), ''user@email.com'', ''2025-01-01T00:00:00.0000000Z'', ''Usuario Operador'', ''$2a$11$WTe0Y5uJdYee4k1s04H0B.NbIdysrkac5pP9jyeVUtUkBmt3pUUzW'', ''User'')');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Activo', N'Email', N'FechaCreacion', N'NombreCompleto', N'PasswordHash', N'Rol') AND [object_id] = OBJECT_ID(N'[Usuarios]'))
        SET IDENTITY_INSERT [Usuarios] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261218124808_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Pedidos_Eliminado_Fecha] ON [Pedidos] ([Eliminado], [Fecha]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261218124808_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Pedidos_Estado] ON [Pedidos] ([Estado]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261218124808_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [UX_Pedidos_NumeroPedido] ON [Pedidos] ([NumeroPedido]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261218124808_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [UX_Usuarios_Email] ON [Usuarios] ([Email]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261218124808_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261218124808_InitialCreate', N'8.0.11');
END;
GO

COMMIT;
GO

