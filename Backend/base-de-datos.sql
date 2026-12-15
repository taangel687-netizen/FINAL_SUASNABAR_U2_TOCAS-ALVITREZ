-- Esquema inicial para MySQL 8.4.
-- Ejecutar con una cuenta con permisos para crear la base y las tablas.
CREATE DATABASE IF NOT EXISTS registro_estudiantes
    CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

USE registro_estudiantes;

CREATE TABLE IF NOT EXISTS estudiantes (
    id BIGINT NOT NULL AUTO_INCREMENT,
    codigo VARCHAR(30) NOT NULL,
    dni VARCHAR(8) NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(254) NOT NULL,
    carrera_profesional VARCHAR(150) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY UKesxuxp7iba25rm2f8p7u97np1 (codigo),
    UNIQUE KEY UKjk2tfkhim3wwtjv6me1utdnwn (dni)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT NOT NULL AUTO_INCREMENT,
    usuario VARCHAR(120) NOT NULL,
    clave_cifrada VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY UK3m5n1w5trapxlbo2s42ugwdmd (usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

