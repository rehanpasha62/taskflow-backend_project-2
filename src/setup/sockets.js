import { Server } from 'socket.io';
import { logger } from './logger.js';

export let io = null;

export function initSockets(server) {
  io = new Server(server, { cors: { origin: '*' } });
  io.on('connection', (socket) => {
    logger.info(`Socket connected ${socket.id}`);
    socket.on('disconnect', () => logger.info(`Socket disconnected ${socket.id}`));
  });
}
