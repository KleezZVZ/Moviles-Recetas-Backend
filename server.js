const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { createTables } = require('./config/database');
const authRoutes = require('./routes/auth');
const recipeRoutes = require('./routes/recipes');
const groupRoutes = require('./routes/groups');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/groups', groupRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API de Recetas funcionando' });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Algo salió mal!' });
});

// Inicializar base de datos y servidor
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await createTables();
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en puerto ${PORT}`);
      console.log(`URL: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error iniciando servidor:', error);
  }
  // Middleware
app.use(cors({
  origin: ['http://localhost:8081', 'exp://192.168.*.*:*'], // Expo Go
  credentials: true
}));
};

startServer();