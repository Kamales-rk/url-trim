require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const routes = require('./routes/linkRoutes');
const os = require('os');

const app = express();
app.use(express.json());

app.use('/api/links', routes); 
app.get('/code/:code', require('./controllers/linkController').getStatsByCode); // stats for single code (public)
app.get('/healthz', async (req, res) => {
  const uptimeSeconds = process.uptime();
  const mem = process.memoryUsage();
  const nodeVersion = process.version;
  const host = os.hostname();

  const mongoState = mongoose.connection.readyState; 

  res.status(200).json({
    status: 'ok',
    uptimeSeconds,
    nodeVersion,
    host,
    memory: {
      rss: mem.rss,
      heapTotal: mem.heapTotal,
      heapUsed: mem.heapUsed,
      external: mem.external
    },
    mongoState
  });
});

app.get('/:code', require('./controllers/linkController').redirectByCode);

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      // options can be added if needed
    });
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server listening on ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
