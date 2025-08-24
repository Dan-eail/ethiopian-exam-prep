import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/client';
import { z } from 'zod';

export const authRoutes = Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  grade: z.number().int().min(11).max(12).optional(),
  stream: z.enum(['natural', 'social']).optional(),
  school: z.string().optional(),
  region: z.string().optional(),
});

authRoutes.post('/register', async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const { password, ...data } = parsed.data;
    const exists = await prisma.user.findUnique({ where: { email: data.email } });
    if (exists) return res.status(409).json({ error: 'Email already in use' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { ...data, passwordHash } });
    await prisma.studyStreak.create({ data: { userId: user.id } });
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });
    return res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e: any) {
    console.error('❌ Register error:', e.message);
    return res.status(500).json({ error: 'Registration failed', detail: e.message });
  }
});

authRoutes.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !await bcrypt.compare(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, isPremium: user.isPremium, stream: user.stream } });
  } catch (e: any) {
    console.error('❌ Login error:', e.message);
    return res.status(500).json({ error: 'Login failed', detail: e.message });
  }
});

authRoutes.get('/me', async (req: Request, res: Response) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const p = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    const user = await prisma.user.findUnique({
      where: { id: p.userId },
      select: { id: true, name: true, email: true, role: true, isPremium: true, grade: true, stream: true, school: true, region: true, createdAt: true }
    });
    if (!user) return res.status(404).json({ error: 'Not found' });
    return res.json({ data: user });
  } catch { return res.status(401).json({ error: 'Invalid token' }); }
});