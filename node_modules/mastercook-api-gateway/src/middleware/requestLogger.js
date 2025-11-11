const { v4: uuidv4 } = require('crypto');

const requestLogger = (req, res, next) => {
  // Generate unique request ID
  req.requestId = uuidv4();
  
  // Log request details
  const startTime = Date.now();
  
  console.log({
    requestId: req.requestId,
    method: req.method,
    url: req.originalUrl,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    timestamp: new Date().toISOString(),
    headers: {
      authorization: req.headers.authorization ? 'Bearer ***' : undefined,
      contentType: req.headers['content-type']
    }
  });

  // Override res.end to capture response details
  const originalEnd = res.end;
  
  res.end = function(...args) {
    const duration = Date.now() - startTime;
    
    console.log({
      requestId: req.requestId,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('Content-Length'),
      timestamp: new Date().toISOString()
    });
    
    originalEnd.apply(res, args);
  };

  next();
};

module.exports = requestLogger;