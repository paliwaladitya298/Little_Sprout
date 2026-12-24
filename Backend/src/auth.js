import { createHash, randomUUID } from 'node:crypto';
import { Router } from 'express';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { AuthAttempt, AuthSession, User } from './authModels.js';

const cookieName = 'little_sprout_session';
const sessionSeconds = 7 * 24 * 60 * 60;
const jwtOptions = { issuer: 'little-sprout', audience: 'little-sprout-store' };
const cookieOptions = {
  httpOnly: true,
  secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
};
// Compare unknown accounts against a bcrypt hash to keep login work comparable.
let unknownPasswordHash;

const credentials = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(1).refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
});
const registration = credentials.extend({
  name: z.string().trim().min(1).max(80),
  password: credentials.shape.password.refine((value) => value.length >= 12),
});

function signingKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('Auth signing secret is missing or invalid');
  }
  return secret;
}

function readClaims(request) {
  const token = request.cookies[cookieName];
  if (!token) return null;
  const secret = signingKey();
  try {
    const claims = jwt.verify(token, secret, { ...jwtOptions, algorithms: ['HS256'] });
    if (typeof claims?.sub !== 'string' || !/^[a-f0-9]{24}$/.test(claims.sub) ||
        typeof claims.jti !== 'string') return null;
    return claims;
  } catch {
    return null;
  }
}

function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email };
}

async function issueSession(response, user, secret, status) {
  const sessionId = randomUUID();
  const token = jwt.sign({}, secret, {
    ...jwtOptions, algorithm: 'HS256', subject: String(user._id),
    jwtid: sessionId, expiresIn: sessionSeconds,
  });
  await AuthSession.create({
    _id: sessionId, userId: user._id, expiresAt: new Date(Date.now() + sessionSeconds * 1000),
  });
  return response.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionSeconds * 1000 })
    .status(status).json({ user: publicUser(user) });
}

async function takeAttempt(scope, value, maxAttempts) {
  const period = 15 * 60 * 1000;
  const windowEnd = (Math.floor(Date.now() / period) + 1) * period;
  const identity = createHash('sha256').update(value).digest('hex');
  const id = `${scope}:${windowEnd}:${identity}`;
  const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowEnd) } };

  try {
    const entry = await AuthAttempt.findOneAndUpdate({ _id: id }, update, {
      upsert: true, returnDocument: 'after',
    });
    return entry.count <= maxAttempts;
  } catch (error) {
    if (error.code !== 11000) throw error;
    const entry = await AuthAttempt.findOneAndUpdate({ _id: id }, { $inc: { count: 1 } }, { returnDocument: 'after' });
    return entry.count <= maxAttempts;
  }
}

function clientIp(request) {
  const forwarded = process.env.VERCEL ? request.get('x-vercel-forwarded-for') : '';
  return forwarded?.split(',')[0].trim() || request.ip || 'unknown';
}

function throttled(response) {
  return response.set('Retry-After', '900').status(429).json({ error: 'Too many attempts. Please try again later.' });
}

export function createAuthRouter(origins) {
  const router = Router();
  router.use(cookieParser());
  router.use((request, response, next) => {
    if (request.method === 'POST' && !origins.includes(request.get('origin'))) {
      return response.status(403).json({ error: 'This origin is not allowed.' });
    }
    next();
  });

  router.post('/register', async (request, response) => {
    const input = registration.safeParse(request.body);
    if (!input.success) return response.status(400).json({ error: 'Enter a name, a valid email and a password of at least 12 characters and at most 72 UTF-8 bytes.' });
    const secret = signingKey();
    if (!await takeAttempt('register-ip', clientIp(request), 12)) return throttled(response);
    const { name, email, password } = input.data;

    await User.init();
    if (await User.exists({ email })) {
      return response.status(409).json({ error: 'This email is already registered. Please sign in.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    let user;
    try {
      user = await User.create({ name, email, passwordHash });
    } catch (error) {
      if (error.code !== 11000) throw error;
      return response.status(409).json({ error: 'This email is already registered. Please sign in.' });
    }
    return issueSession(response, user, secret, 201);
  });

  router.post('/login', async (request, response) => {
    const input = credentials.safeParse(request.body);
    if (!input.success) return response.status(400).json({ error: 'Enter a valid email and password.' });
    const secret = signingKey();
    const { email, password } = input.data;
    if (!await takeAttempt('login-ip', clientIp(request), 60) ||
        !await takeAttempt('login-email', email, 15)) return throttled(response);

    const user = await User.findOne({ email }).select('+passwordHash');
    const fallbackHash = () => (unknownPasswordHash ??= bcrypt.hash('unused little sprout credential', 12));
    const matches = await bcrypt.compare(password, user?.passwordHash ?? await fallbackHash());
    if (!user || !matches) return response.status(401).json({ error: 'Email or password is incorrect.' });
    return issueSession(response, user, secret, 200);
  });

  router.get('/me', async (request, response) => {
    const claims = readClaims(request);
    if (!claims || !await AuthSession.exists({
      _id: claims.jti, userId: claims.sub, expiresAt: { $gt: new Date() },
    })) return response.status(401).json({ error: 'Sign in to continue.' });

    const user = await User.findById(claims.sub);
    if (!user) return response.status(401).json({ error: 'Sign in to continue.' });
    return response.json({ user: publicUser(user) });
  });

  router.post('/logout', async (request, response) => {
    const claims = readClaims(request);
    if (claims) await AuthSession.deleteOne({ _id: claims.jti, userId: claims.sub });
    response.clearCookie(cookieName, cookieOptions).status(204).end();
  });

  return router;
}
