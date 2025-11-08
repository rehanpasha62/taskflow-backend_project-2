import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { Project, Task } from '../models/index.js';
import { Sequelize } from 'sequelize';

const router = Router();

router.get('/project/:projectId/summary', auth(true), async (req,res,next)=>{
  try {
    const projectId = Number(req.params.projectId);
    const project = await Project.findByPk(projectId);
    if (!project) return res.status(404).json({ message: 'Not found' });
    const totals = await Task.findAll({
      attributes: ['status', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
      where: { projectId },
      group: ['status']
    });
    const data = totals.reduce((acc, t) => ({ ...acc, [t.get('status')]: Number(t.get('count')) }), {});
    res.json({ projectId, statusCounts: data });
  } catch (e) { next(e); }
});

router.get('/team/:teamId/productivity', auth(true), async (req,res,next)=>{
  try {
    // simple placeholder: number of completed tasks in last 30 days for projects in team
    const teamId = Number(req.params.teamId);
    const projects = await Project.findAll({ where: { teamId } });
    const projectIds = projects.map(p => p.id);
    const count = await Task.count({ where: { projectId: projectIds, status: 'done' } });
    res.json({ teamId, completedLastPeriod: count });
  } catch (e) { next(e); }
});

export default router;
