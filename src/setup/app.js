import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import hpp from 'hpp';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { apiLimiter } from '../middlewares/rateLimit.js';
import { errorHandler } from '../middlewares/errorHandler.js';
import { sequelize } from './db.js';
import routes from '../routes/index.js';

dotenv.config();
const app = express();

app.use(helmet());
app.use(cors());
app.use(hpp());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(apiLimiter);

// static upload dir
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// health
app.get('/health', (req,res)=>res.json({ ok: true, uptime: process.uptime() }));

// mount api
app.use('/api/v1', routes);

// error handler
app.use(errorHandler);

// connect DB
(async () => {
  try {
    await sequelize.authenticate();
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: true });
    }
    console.log('DB connected');
  } catch (err) {
    console.error('DB connection failed:', err.message);
  }
})();

export { app };
