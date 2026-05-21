const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// POST - Registro
router.post('/registro', async (req, res) => {
  const { nombre, email, password, rol_id } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: ' Todos los campos son obligatorios' });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const rolFinal = rol_id || 2; // por defecto cliente

    const sql = 'INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES (?, ?, ?, ?)';
    db.query(sql, [nombre, email, hash, rolFinal], (err, resultado) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ error: 'El email ya está registrado' });
        }
        return res.status(500).json({ error: 'Error al registrar usuario' });
      }
      res.json({ mensaje: 'Usuario registrado correctamente', id: resultado.insertId });
    });

  } catch (err) {
    res.status(500).json({ error: 'Error del servidor' });
  }

});

// POST - Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
  }

  // Traemos usuario junto con su rol
  const sql = `
    SELECT u.*, r.nombre AS rol 
    FROM usuarios u 
    JOIN roles r ON u.rol_id = r.id 
    WHERE u.email = ?
  `;

  db.query(sql, [email], async (err, resultados) => {
    if (err) return res.status(500).json({ error: 'Error del servidor' });

    if (resultados.length === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    const usuario = resultados[0];

    const passwordValida = await bcrypt.compare(password, usuario.password_hash);
    if (!passwordValida) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      mensaje: 'Login exitoso',
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });
  });
});

module.exports = router;