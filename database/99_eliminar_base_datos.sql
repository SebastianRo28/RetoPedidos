
USE [master];
GO
IF DB_ID(N'PedidosDB') IS NOT NULL
BEGIN
    ALTER DATABASE [PedidosDB] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE [PedidosDB];
    PRINT 'Base de datos PedidosDB eliminada.';
END
ELSE
    PRINT 'La base de datos PedidosDB no existe.';
GO
