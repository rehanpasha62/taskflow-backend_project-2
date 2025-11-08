import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { auth } from '../middlewares/auth.js';
import { Attachment } from '../models/index.js';

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req,file,cb)=>cb(null, uploadDir),
  filename: (req,file,cb)=>{
    const unique = Date.now() + '-' + Math.round(Math.random()*1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

const router = Router();

router.post('/', auth(true), upload.single('file'), async (req,res,next)=>{
  try {
    const rec = await Attachment.create({
      userId: req.user.id,
      filename: req.file.originalname,
      path: `/${uploadDir}/${req.file.filename}`,
      mime_type: req.file.mimetype,
      size: req.file.size,
      taskId: req.body.taskId || null,
      projectId: req.body.projectId || null,
    });
    res.status(201).json(rec);
  } catch (e) { next(e); }
});

export default router;
