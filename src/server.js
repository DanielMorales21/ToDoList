// server.js
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

/** =========================
 *  MYSQL CONFIG (simple)
 *  ========================= */
const db = mysql.createPool({
  host: "localhost",
  user: "dev",
  password: "Admin123!",
  database: "habit_app",
  waitForConnections: true,
  connectionLimit: 10,
});

/** Helper: fecha "YYYY-MM-DD" */
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/** =========================
 *  CRUD DE HÁBITOS (MySQL)
 *  ========================= */

/**
 * GET /habits
 * Lista hábitos + indicador si está hecho hoy (doneToday)
 */
app.get("/habits", async (req, res) => {
  try {
    const today = todayISO();

    // Traemos hábitos y si existe un log para hoy
    const [rows] = await db.query(
        `
      SELECT h.id, h.title, h.created_at,
             CASE WHEN hl.id IS NULL THEN 0 ELSE 1 END AS doneToday
      FROM habits h
      LEFT JOIN habit_logs hl
        ON hl.habit_id = h.id AND hl.date = ?
      ORDER BY h.id DESC
      `,
        [today]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al listar hábitos" });
  }
});

/**
 * GET /habits/:id
 * Obtener 1 hábito + doneDates (fechas en que se marcó)
 */
app.get("/habits/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const [[habit]] = await db.query(
        "SELECT id, title, created_at FROM habits WHERE id = ?",
        [id]
    );

    if (!habit) return res.status(404).json({ message: "Hábito no encontrado" });

    const [logs] = await db.query(
        "SELECT date FROM habit_logs WHERE habit_id = ? ORDER BY date DESC",
        [id]
    );

    habit.doneDates = logs.map((l) => String(l.date)); // date viene como YYYY-MM-DD
    res.json(habit);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener hábito" });
  }
});

/**
 * POST /habits
 * Crear hábito
 * Body: { "title": "Tomar agua" }
 */
app.post("/habits", async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "title es requerido" });
    }

    const [result] = await db.query("INSERT INTO habits (title) VALUES (?)", [
      title.trim(),
    ]);

    const [rows] = await db.query(
        "SELECT id, title, created_at FROM habits WHERE id = ?",
        [result.insertId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al crear hábito" });
  }
});

/**
 * PUT /habits/:id
 * Editar hábito (solo title)
 * Body: { "title": "Nuevo nombre" }
 */
app.put("/habits/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "title es requerido" });
    }

    const [result] = await db.query("UPDATE habits SET title = ? WHERE id = ?", [
      title.trim(),
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Hábito no encontrado" });
    }

    const [rows] = await db.query(
        "SELECT id, title, created_at FROM habits WHERE id = ?",
        [id]
    );

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al actualizar hábito" });
  }
});

/**
 * DELETE /habits/:id
 * Eliminar hábito (sus logs se borran por ON DELETE CASCADE)
 */
app.delete("/habits/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const [result] = await db.query("DELETE FROM habits WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Hábito no encontrado" });
    }

    res.json({ message: "Eliminado" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al eliminar hábito" });
  }
});

/** =========================================
 *  TOGGLE: MARCAR / DESMARCAR "HECHO HOY"
 *  =========================================
 *
 * Lógica:
 * 1) Ver si existe log (habit_id, hoy)
 * 2) Si existe -> DELETE (desmarcar)
 * 3) Si no existe -> INSERT (marcar)
 */
app.post("/habits/:id/toggle-today", async (req, res) => {
  const conn = await db.getConnection();
  try {
    const id = Number(req.params.id);
    const today = todayISO();

    // Validar existencia del hábito
    const [[habit]] = await conn.query("SELECT id, title FROM habits WHERE id = ?", [id]);
    if (!habit) return res.status(404).json({ message: "Hábito no encontrado" });

    // Verificar si ya está marcado hoy
    const [[log]] = await conn.query(
        "SELECT id FROM habit_logs WHERE habit_id = ? AND date = ?",
        [id, today]
    );

    if (log) {
      await conn.query("DELETE FROM habit_logs WHERE id = ?", [log.id]);
      return res.json({ message: "Desmarcado para hoy", habitId: id, date: today, done: false });
    } else {
      await conn.query("INSERT INTO habit_logs (habit_id, date) VALUES (?, ?)", [id, today]);
      return res.json({ message: "Marcado para hoy", habitId: id, date: today, done: true });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al hacer toggle" });
  } finally {
    conn.release();
  }
});

/**
 * GET /habits/today
 * Resumen: total, doneCount, pendingCount + listas
 */
app.get("/habits/today", async (req, res) => {
  try {
    const today = todayISO();

    const [all] = await db.query(
        "SELECT id, title, created_at FROM habits ORDER BY id DESC"
    );

    const [doneRows] = await db.query(
        `
      SELECT h.id, h.title, h.created_at
      FROM habits h
      INNER JOIN habit_logs hl
        ON hl.habit_id = h.id AND hl.date = ?
      ORDER BY h.id DESC
      `,
        [today]
    );

    const doneIds = new Set(doneRows.map((h) => h.id));
    const pendingRows = all.filter((h) => !doneIds.has(h.id));

    res.json({
      date: today,
      total: all.length,
      doneCount: doneRows.length,
      pendingCount: pendingRows.length,
      done: doneRows,
      pending: pendingRows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al obtener resumen de hoy" });
  }
});

/** ======= START ======= */
app.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT} server-b.js`);
});