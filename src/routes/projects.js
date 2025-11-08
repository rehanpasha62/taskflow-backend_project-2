import { Router } from 'express';
import { body, param, validationResult } from 'express-validator';
import { auth } from '../middlewares/auth.js';
import { Project, Task } from '../models/index.js';
import { getPagination } from '../utils/pagination.js';

const router = Router();

router.post('/',
  auth(true),
  body('name').isString().isLength({ min: 2 }),
  async (req,res,next)=>{
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const project = await Project.create({ ...req.body });
      res.status(201).json(project);
    } catch (e) { next(e); }
  }
);

router.get('/', auth(true), async (req,res,next)=>{
  try {
    const { limit, offset, page } = getPagination(req.query);
    const { rows, count } = await Project.findAndCountAll({ limit, offset, order: [['createdAt','DESC']] });
    res.json({ data: rows, meta: { page, limit, total: count } });
  } catch (e) { next(e); }
});

router.get('/:id', auth(true), async (req,res,next)=>{
  try {
    const project = await Project.findByPk(req.params.id, { include: [Task] });
    if (!project) return res.status(404).json({ message: 'Not found' });
    res.json(project);
  } catch (e) { next(e); }
});

router.patch('/:id', auth(true), async (req,res,next)=>{
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    await project.update(req.body);
    res.json(project);
  } catch (e) { next(e); }
});

router.delete('/:id', auth(true), async (req,res,next)=>{
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    await project.destroy();
    res.json({ message: 'Deleted' });
  } catch (e) { next(e); }
});

export default router;
