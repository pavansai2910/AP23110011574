const express = require('express');
const loggingMiddleware = require('../logging_middleware/index');

const app = express();
const port = 8080;

// 1. Completely and correctly integrating the logging middleware
app.use(loggingMiddleware);

app.get('/', (req, res) => {
  res.json({ message: "Notification Backend is running with logging middleware enabled!" });
});

app.get('/health', (req, res) => {
  res.json({ status: "ok" });
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
  console.log('Any requests made to this server will now be logged by the custom logging_middleware!');
});
