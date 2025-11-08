import http from 'http';
import { app } from './setup/app.js';
import { initSockets } from './setup/sockets.js';
import { logger } from './setup/logger.js';
import dotenv from 'dotenv';
dotenv.config();

const PORT = process.env.PORT || 4000;
const server = http.createServer(app);
initSockets(server);

server.listen(PORT, () => {
  logger.info(`TaskFlow server running on http://localhost:${PORT}`);
});
