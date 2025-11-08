import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { auth } from '../middlewares/auth.js';
import { Comment } from '../models/index.js';
import { io } from '../setup/sockets.js';

const router = Router();

router.post('/',
  auth(true),
  body('taskId').isInt(),
  body('body').isString().isLength({ min: 1 }),
  async (req,res,next)=>{
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const comment = await Comment.create({
        taskId: req.body.taskId,
        userId: req.user.id,
        body: req.body.body,
        parentId: req.body.parentId || null
      });
      io?.emit('comment:created', { id: comment.id, taskId: comment.taskId });
      res.status(201).json(comment);
    } catch (e) { next(e); }
  }
);

export default router;
