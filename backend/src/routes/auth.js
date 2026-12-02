import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { memory } from '../store.js';
import { protect } from '../middleware/auth.js';
import { sendEmail, emailHtml } from '../services/email.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'candidate', skills = [], education = '', experience = '', location = '', company = '' } = req.body;
    if (!name || !email || !password || password.length < 8) return res.status(400).json({ message: 'Name, email and password (8+ characters) are required' });
    if (!['candidate', 'employer'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
    const normalizedEmail = email.toLowerCase().trim();
    const exists = globalThis.mongoReady ? await User.findOne({ email: normalizedEmail }) : memory.users.find(u => u.email === normalizedEmail);
    if (exists) return res.status(409).json({ message: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    let user;
    if (globalThis.mongoReady) user = await User.create({ name, email: normalizedEmail, passwordHash, role, skills, education, experience, location, company });
    else { user = { id: crypto.randomUUID(), name, email: normalizedEmail, passwordHash, role, skills, education, experience, location, company }; memory.users.push(user); }
    const token = jwt.sign({ id: user.id || user._id }, process.env.JWT_SECRET || 'dev_only_change_me', { expiresIn: '7d' });
    await sendEmail({
      to: user.email,
      subject: 'Welcome to Udyog Saarthi',
      text: `Hello ${user.name}, welcome to Udyog Saarthi. Your account is ready. You can now explore opportunities and manage your applications.`,
      html: emailHtml('Welcome to Udyog Saarthi', `Hello ${user.name}, your account is ready. You can now explore opportunities and manage your applications.`)
    });
    res.status(201).json({ token, user: safe(user) });
  } catch (e) { res.status(500).json({ message: 'Could not create account', error: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const email = (req.body.email || '').toLowerCase().trim();
    const user = globalThis.mongoReady ? await User.findOne({ email }) : memory.users.find(u => u.email === email);
    if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash))) return res.status(401).json({ message: 'Incorrect email or password' });
    const token = jwt.sign({ id: user.id || user._id }, process.env.JWT_SECRET || 'dev_only_change_me', { expiresIn: '7d' });
    res.json({ token, user: safe(user) });
  } catch (e) { res.status(500).json({ message: 'Login failed' }); }
});

router.get('/me', protect, (req, res) => res.json({ user: safe(req.user) }));
router.put('/me', protect, async (req, res) => {
  const allowed = ['name', 'company', 'skills', 'education', 'experience', 'interests', 'location', 'accommodations', 'disabilityType', 'disabilityPercentage', 'disabilityState', 'udidReference'];
  const patch = Object.fromEntries(allowed.filter(k => req.body[k] !== undefined).map(k => [k, req.body[k]]));
  let u;
  if (globalThis.mongoReady) u = await User.findByIdAndUpdate(req.user._id, patch, { new: true }).select('-passwordHash');
  else { Object.assign(req.user, patch); u = req.user; }
  res.json({ user: safe(u) });
});

function safe(u) {
  return { id: String(u.id || u._id), name: u.name, email: u.email, role: u.role, company: u.company || '', skills: u.skills || [], education: u.education || '', experience: u.experience || '', interests: u.interests || [], location: u.location || '', accommodations: u.accommodations || [], disabilityType: u.disabilityType || '', disabilityPercentage: u.disabilityPercentage ?? null, disabilityState: u.disabilityState || '', udidReference: u.udidReference || '', udidStatus: u.udidStatus || 'not_submitted' };
}
export default router;
