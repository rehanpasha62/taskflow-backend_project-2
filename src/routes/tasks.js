import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { auth } from '../middlewares/auth.js';
import { Task, TaskDependency, TaskAssignee, Project } from '../models/index.js';
import { getPagination } from '../utils/pagination.js';
import { io } from '../setup/sockets.js';

const router = Router();

router.post('/',
  auth(true),
  body('projectId').isInt(),
  body('title').isString().isLength({ min: 2 }),
  async (req,res,next)=>{
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const task = await Task.create({ 
        projectId: req.body.projectId, 
        title: req.body.title,
        description: req.body.description || null,
        priority: req.body.priority || 'medium',
        status: req.body.status || 'todo',
        category: req.body.category || null,
        due_date: req.body.due_date || null,
        estimate_hours: req.body.estimate_hours || 0
      });
      io?.emit('task:created', { id: task.id, title: task.title, projectId: task.projectId });
      res.status(201).json(task);
    } catch (e) { next(e); }
  }
);

router.get('/', auth(true), async (req,res,next)=>{
  try {
    const where = {};
    if (req.query.projectId) where.projectId = Number(req.query.projectId);
    const { limit, offset, page } = getPagination(req.query);
    const { rows, count } = await Task.findAndCountAll({ where, limit, offset, order: [['createdAt','DESC']] });
    res.json({ data: rows, meta: { page, limit, total: count } });
  } catch (e) { next(e); }
});

router.patch('/:id', auth(true), async (req,res,next)=>{
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Not found' });
    await task.update(req.body);
    res.json(task);
  } catch (e) { next(e); }
});

router.delete('/:id', auth(true), async (req,res,next)=>{
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Not found' });
    await task.destroy();
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
});

router.post('/:id/dependencies', auth(true), body('dependsOnId').isInt(), async (req,res,next)=>{
  try {
    const taskId = Number(req.params.id);
    const dependsOnId = Number(req.body.dependsOnId);
    await TaskDependency.create({ taskId, dependsOnId });
    res.status(201).json({ message: 'Added dependency' });
  } catch (e) { next(e); }
});

router.post('/:id/assign', auth(true), body('userId').isInt(), async (req,res,next)=>{
  try {
    const taskId = Number(req.params.id);
    const userId = Number(req.body.userId);
    await TaskAssignee.create({ taskId, userId });
    res.status(201).json({ message: 'Assigned' });
  } catch (e) { next(e); }
});

export default router;
