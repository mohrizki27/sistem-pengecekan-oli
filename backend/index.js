const app = require('./src/app');
const config = require('./src/config');

app.listen(config.port, () => {
  console.log(`Backend berjalan di http://localhost:${config.port}`);
  console.log(`ML service: ${config.mlServiceUrl}`);
});
