require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/database');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    const dbStatus = await testConnection();
    console.log(`PostgreSQL connected at ${dbStatus.connected_at}`);
  } catch (err) {
    console.error('Warning: Unable to connect to PostgreSQL on startup:', err.message);
    console.error('Verify DATABASE_URL in server/.env and ensure schema.sql has been run.');
  }

  app.listen(PORT, () => {
    console.log(`GILADSA Lessons API listening on http://localhost:${PORT}`);
  });
};

startServer();
