const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');

// GET - Ver todos los usuarios
router.get('/', (req, res) => {
  const sql = `
    SELECT u.id, u.nombre, u.email, r.nombre AS rol 
    FROM usuarios u
    JOIN roles r ON u.rol_id = r.id
  `;
  db.query(sql, (err, resultados) => {
    if (err) return res.status(500).json({ error: 'Error al obtener usuarios' });
    res.json(resultados);
  });
});

// GET - Ver un usuario por id
router.get('/:id', (req, res) => {
  const sql = `
    SELECT u.id, u.nombre, u.email, r.nombre AS rol 
    FROM usuarios u
    JOIN roles r ON u.rol_id = r.id
    WHERE u.id = ?
  `;
  db.query(sql, [req.params.id], (err, resultados) => {
    if (err) return res.status(500).json({ error: 'Error al obtener usuario' });
    if (resultados.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(resultados[0]);
  });
});

// PUT - Actualizar usuario
router.put('/:id', async (req, res) => {
  const { nombre, email, password, rol_id } = req.body;

  try {
    let sql, params;

    if (password) {
      const hash = await bcrypt.hash(password, 10);
      sql = 'UPDATE usuarios SET nombre=?, email=?, password_hash=?, rol_id=? WHERE id=?';
      params = [nombre, email, hash, rol_id || 2, req.params.id];
    } else {
      sql = 'UPDATE usuarios SET nombre=?, email=?, rol_id=? WHERE id=?';
      params = [nombre, email, rol_id || 2, req.params.id];
    }

    db.query(sql, params, (err, resultado) => {
      if (err) return res.status(500).json({ error: 'Error al actualizar usuario' });
      if (resultado.affectedRows === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
      res.json({ mensaje: 'Usuario actualizado correctamente' });
    });

  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// DELETE - Borrar usuario
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM usuarios WHERE id = ?', [req.params.id], (err, resultado) => {
    if (err) return res.status(500).json({ error: 'Error al borrar usuario' });
    if (resultado.affectedRows === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ mensaje: 'Usuario borrado correctamente' });
  });
});

module.exports = router;