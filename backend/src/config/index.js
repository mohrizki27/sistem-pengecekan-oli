require('dotenv').config();

const num = (v, def) => {
  const n = Number(v);
  return v !== undefined && v !== '' && Number.isFinite(n) ? n : def;
};

module.exports = {
  port: num(process.env.PORT, 3000),
  mlServiceUrl: (process.env.ML_SERVICE_URL || 'http://localhost:8000').replace(/\/+$/, ''),
  mlTimeoutMs: num(process.env.ML_TIMEOUT_MS, 30000),
  maxUploadMb: num(process.env.MAX_UPLOAD_MB, 8),
  confThreshold: num(process.env.CONF_THRESHOLD, 0.6),
  corsOrigins: (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
};
