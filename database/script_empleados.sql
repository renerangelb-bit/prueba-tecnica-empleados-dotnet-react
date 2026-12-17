-- ============================================================================
-- Prueba Técnica .NET - Sistema de Registro de Empleados (CRUD)
-- Motor: SQL Server
-- ============================================================================

-- 1. Crear la base de datos si no existe
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'PruebaEtronicDB')
BEGIN
    CREATE DATABASE PruebaEtronicDB;
END
GO

USE PruebaEtronicDB;
GO

-- 2. Crear la tabla Empleados con los campos y longitudes exactas requeridas
IF OBJECT_ID(N'dbo.Empleados', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Empleados (
        Id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Empleados PRIMARY KEY,
        Nombre VARCHAR(120) NOT NULL,
        Telefono VARCHAR(20) NOT NULL,
        Puesto VARCHAR(80) NOT NULL,
        FechaIngreso DATE NOT NULL
    );
END
GO

-- 3. Insertar registros de prueba (solo si la tabla está vacía)
IF NOT EXISTS (SELECT 1 FROM dbo.Empleados)
BEGIN
    INSERT INTO dbo.Empleados (Nombre, Telefono, Puesto, FechaIngreso)
    VALUES
        ('Ana Sofía Martínez López', '4491234567', 'Desarrolladora Backend', '2024-03-15'),
        ('Carlos Eduardo Ramírez Torres', '4492345678', 'Analista de QA', '2023-11-01'),
        ('Fernanda Guadalupe Morales Cruz', '4493456789', 'Diseñadora UX/UI', '2025-01-20'),
        ('Jorge Luis Hernández Vega', '4494567890', 'Líder Técnico', '2022-08-10');
END
GO