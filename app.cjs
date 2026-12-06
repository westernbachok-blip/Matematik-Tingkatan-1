// CommonJS entrypoint wrapper for hosts (such as cPanel / Phusion Passenger)
// that require a .cjs startup file when package.json uses "type": "module".
import('./server.js').catch((err) => {
  console.error('Failed to start server.js:', err);
  process.exit(1);
});
