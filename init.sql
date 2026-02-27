CREATE DATABASE todo_app_db;

CREATE TABLE tareas (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL CHECK (length(trim(titulo)) > 0),
    completado SMALLINT DEFAULT 0 CHECK (completado IN (0, 1)),
    notas TEXT,                  
    prioridad INTEGER DEFAULT 1, 
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO tareas (titulo, completado, notas, prioridad) VALUES 
('Instalar dependencias del backend', 1, 'Usar npm install', 3),
('Crear base de datos en Postgres', 1, 'Nombre: todo_app_db', 3),
('Conectar API con Frontend', 0, 'Usar fetch en el archivo app.js', 2);