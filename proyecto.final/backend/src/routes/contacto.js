const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST - Guardar mensaje de contacto
router.post('/', (req, res) => {
  const { nombre, email, mensaje } = req.body;

  if (!nombre || !email || !mensaje) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  const sql = 'INSERT INTO contacto (nombre, email, mensaje) VALUES (?, ?, ?)';
  db.query(sql, [nombre, email, mensaje], (err, resultado) => {
    if (err) {
      return res.status(500).json({ error: 'Error al guardar mensaje' });
    }
    res.json({ mensaje: 'Mensaje enviado correctamente', id: resultado.insertId });
  });
});

module.exports = router;

// GET - Ver todos los mensajes
router.get('/', (req, res) => {
  db.query('SELECT * FROM contacto ORDER BY id DESC', (err, resultados) => {
    if (err) return res.status(500).json({ error: 'Error al obtener mensajes' });
    res.json(resultados);
  });
});