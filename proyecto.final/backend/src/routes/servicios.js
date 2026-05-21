const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET - Obtener todos los servicios
router.get('/', (req, res) => {
  db.query('SELECT * FROM servicios', (err, resultados) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener servicios' });
    }
    res.json(resultados);
  });
});

module.exports = router;

// POST - Agregar servicio
router.post('/', (req, res) => {
  const { nombre, descripcion } = req.body;
  db.query('INSERT INTO servicios (nombre, descripcion) VALUES (?, ?)', 
  [nombre, descripcion], (err, resultado) => {
    if (err) return res.status(500).json({ error: 'Error al crear servicio' });
    res.json({ mensaje: 'Servicio creado', id: resultado.insertId });
  });
});

// DELETE - Borrar servicio
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM servicios WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: 'Error al borrar servicio' });
    res.json({ mensaje: 'Servicio borrado' });
  });
});