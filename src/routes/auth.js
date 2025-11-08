import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

const router = Router();

router.post('/register',
  body('name').isString().isLength({ min: 2 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  async (req,res,next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const { name, email, password } = req.body;
      const exists = await User.findOne({ where: { email } });
      if (exists) return res.status(409).json({ message: 'Email in use' });
      const password_hash = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, password_hash });
      res.status(201).json({ id: user.id, name: user.name, email: user.email });
    } catch (e) { next(e); }
  }
);

router.post('/login',
  body('email').isEmail(),
  body('password').isString(),
  async (req,res,next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const { email, password } = req.body;
      const user = await User.findOne({ where: { email } });
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
      const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET || 'secret', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
      res.json({ token });
    } catch (e) { next(e); }
  }
);

export default router;
