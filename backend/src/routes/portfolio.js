import { Router } from 'express';
import { getProjects, getSkills } from '../db.js';

const router = Router();

router.get('/projects', async (_req, res, next) => {
  try { res.json({ success: true, data: await getProjects() }); } catch (err) { next(err); }
});

router.get('/skills', async (_req, res, next) => {
  try { res.json({ success: true, data: await getSkills() }); } catch (err) { next(err); }
});

export default router;
