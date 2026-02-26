const express = require("express");
const cors = require("cors");
const { Pool } = require("pg"); 

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());


const db = new Pool({
  host: "localhost",
  user: "postgres",
  password: "root", 
  database: "todo_app_db",
  port: 5432,
});



app.get("/api/tareas", async (req, res) => {
  try {
    const { rows } = await db.query(
      "SELECT id, titulo, completado, notas, prioridad, fecha_creacion FROM tareas ORDER BY id DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al listar tareas" });
  }
});


app.get("/api/tareas/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const { rows } = await db.query(
      "SELECT id, titulo, completado, notas, prioridad, fecha_creacion FROM tareas WHERE id = $1",
      [id]
    );

    if (rows.length === 0) return res.status(404).json({ message: "Tarea no encontrada" });

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener la tarea" });
  }
});


app.post("/api/tareas", async (req, res) => {
  try {
    const { titulo } = req.body;

    if (!titulo || !titulo.trim()) {
      return res.status(400).json({ message: "El título es requerido" });
    }

    const { rows } = await db.query(
      "INSERT INTO tareas (titulo) VALUES ($1) RETURNING id, titulo, completado, fecha_creacion",
      [titulo.trim()]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al crear la tarea" });
  }
});


app.put("/api/tareas/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { titulo } = req.body;

    if (!titulo || !titulo.trim()) {
      return res.status(400).json({ message: "El título es requerido" });
    }

    const { rows } = await db.query(
      "UPDATE tareas SET titulo = $1, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, titulo, completado, fecha_creacion",
      [titulo.trim(), id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Tarea no encontrada" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al actualizar la tarea" });
  }
});


app.delete("/api/tareas/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const { rowCount } = await db.query("DELETE FROM tareas WHERE id = $1", [id]);

    if (rowCount === 0) {
      return res.status(404).json({ message: "Tarea no encontrada" });
    }

    res.json({ message: "Eliminada" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al eliminar la tarea" });
  }
});


app.post("/api/tareas/:id/toggle", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const check = await db.query("SELECT completado FROM tareas WHERE id = $1", [id]);
    
    if (check.rows.length === 0) {
        return res.status(404).json({ message: "Tarea no encontrada" });
    }

    const estadoActual = check.rows[0].completado;
    const nuevoEstado = estadoActual === 1 ? 0 : 1;

    await db.query("UPDATE tareas SET completado = $1 WHERE id = $2", [nuevoEstado, id]);

    res.json({ 
        message: nuevoEstado === 1 ? "Tarea marcada como completada" : "Tarea desmarcada", 
        tareaId: id, 
        completado: nuevoEstado 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cambiar estado de la tarea" });
  }
});


app.get("/api/tareas/resumen", async (req, res) => {
  try {
    const { rows: all } = await db.query("SELECT id, titulo, completado, fecha_creacion FROM tareas ORDER BY id DESC");
    
    const doneRows = all.filter(t => t.completado === 1);
    const pendingRows = all.filter(t => t.completado === 0);

    res.json({
      total: all.length,
      doneCount: doneRows.length,
      pendingCount: pendingRows.length,
      done: doneRows,
      pending: pendingRows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener resumen de tareas" });
  }
});

app.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT}`);
});