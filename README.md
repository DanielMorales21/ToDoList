Todo List MVP - Proyecto Final Web 1

Aplicación web para la gestión de tareas diarias.
Arquitectura Cliente-Servidor con API REST propia y persistencia en PostgreSQL.
Enfoque Mobile First y desarrollada sin frameworks en el frontend.

Tecnologías

Frontend: HTML, CSS, JavaScript 

Backend: Node.js, Express, Cors

Base de Datos: PostgreSQL (pg)

Requisitos

Node.js 

PostgreSQL

Navegador web

1. Configuración de la Base de Datos

Abrir pgAdmin o la consola psql.

Ejecutar el archivo init.sql que está en la raíz del proyecto.

Este script:

Crea la base de datos todo_app_db

Crea la tabla tareas

Inserta 3 tareas de prueba

2. Variables de Entorno

En la carpeta raíz del backend, crear un archivo .env con la siguiente configuración:

PORT=3000
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_NAME=todo_app_db
DB_PORT=5432
3. Ejecutar el Backend

En la raíz del proyecto:

npm install
npm run dev

Si todo funciona correctamente, verás:

API corriendo en http://localhost:3000
4. Ejecutar el Frontend

Ir a la carpeta frontend/.

Abrir index.html en el navegador

La aplicación debería mostrar las tareas almacenadas en la base de datos.
