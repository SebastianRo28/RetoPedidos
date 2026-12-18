
SET NOCOUNT ON;
GO

USE [PedidosDB];
GO


IF OBJECT_ID(N'dbo.__EFMigrationsHistory', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.[__EFMigrationsHistory] (
        [MigrationId]    nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32)  NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END
GO


IF OBJECT_ID(N'dbo.Pedidos', N'U') IS NULL
BEGIN
    PRINT 'Creando tabla Pedidos...';
    CREATE TABLE dbo.Pedidos (
        Id                 INT IDENTITY(1,1) NOT NULL,
        NumeroPedido       VARCHAR(50)       NOT NULL,
        Cliente            VARCHAR(150)      NOT NULL,
        Fecha              DATETIME          NOT NULL,
        Total              DECIMAL(10,2)     NOT NULL,
        Estado             VARCHAR(50)       NOT NULL,
        Eliminado          BIT               NOT NULL CONSTRAINT DF_Pedidos_Eliminado     DEFAULT (CAST(0 AS BIT)),
        FechaEliminacion   DATETIME2         NULL,
        EliminadoPor       VARCHAR(150)      NULL,
        FechaCreacion      DATETIME2         NOT NULL CONSTRAINT DF_Pedidos_FechaCreacion DEFAULT (SYSUTCDATETIME()),
        CreadoPor          VARCHAR(150)      NULL,
        FechaModificacion  DATETIME2         NULL,
        ModificadoPor      VARCHAR(150)      NULL,
        CONSTRAINT PK_Pedidos PRIMARY KEY (Id),
        CONSTRAINT CK_Pedidos_Total_Positivo CHECK (Total > 0),
        CONSTRAINT CK_Pedidos_Estado CHECK (Estado IN ('Registrado', 'EnProceso', 'Enviado', 'Entregado', 'Cancelado'))
    );

    CREATE UNIQUE INDEX UX_Pedidos_NumeroPedido    ON dbo.Pedidos (NumeroPedido);
    CREATE        INDEX IX_Pedidos_Eliminado_Fecha ON dbo.Pedidos (Eliminado, Fecha);
    CREATE        INDEX IX_Pedidos_Estado          ON dbo.Pedidos (Estado);
END
ELSE
    PRINT 'La tabla Pedidos ya existe. Se omite.';
GO


IF OBJECT_ID(N'dbo.Usuarios', N'U') IS NULL
BEGIN
    PRINT 'Creando tabla Usuarios...';
    CREATE TABLE dbo.Usuarios (
        Id             INT IDENTITY(1,1) NOT NULL,
        Email          VARCHAR(150)      NOT NULL,
        NombreCompleto VARCHAR(150)      NOT NULL,
        PasswordHash   VARCHAR(255)      NOT NULL,
        Rol            VARCHAR(20)       NOT NULL,
        Activo         BIT               NOT NULL CONSTRAINT DF_Usuarios_Activo        DEFAULT (CAST(1 AS BIT)),
        FechaCreacion  DATETIME2         NOT NULL CONSTRAINT DF_Usuarios_FechaCreacion DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT PK_Usuarios PRIMARY KEY (Id)
    );

    CREATE UNIQUE INDEX UX_Usuarios_Email ON dbo.Usuarios (Email);
END
ELSE
    PRINT 'La tabla Usuarios ya existe. Se omite.';
GO


IF NOT EXISTS (SELECT 1 FROM dbo.[__EFMigrationsHistory] WHERE MigrationId = N'20261218124808_InitialCreate')
BEGIN
    INSERT INTO dbo.[__EFMigrationsHistory] (MigrationId, ProductVersion)
    VALUES (N'20261218124808_InitialCreate', N'8.0.11');
END
GO

PRINT 'Script 02 finalizado.';
GO
