
SET NOCOUNT ON;
GO

USE [master];
GO

IF DB_ID(N'PedidosDB') IS NULL
BEGIN
    PRINT 'Creando base de datos PedidosDB...';
    CREATE DATABASE [PedidosDB] COLLATE Modern_Spanish_CI_AI; -- insensible a mayúsculas y tildes
END
ELSE
BEGIN
    PRINT 'La base de datos PedidosDB ya existe. Se omite la creación.';
END
GO

ALTER DATABASE [PedidosDB] SET READ_COMMITTED_SNAPSHOT ON WITH ROLLBACK IMMEDIATE;
GO

PRINT 'Script 01 finalizado.';
GO
