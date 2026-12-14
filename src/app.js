import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { site } from './config/site.js';
import { SQLiteSessionStore } from './middleware/sqlite-session-store.js';
import { csrfProtection, generateCsrfToken } from './middleware/csrf.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
export const app = express();

app.disable('x-powered-by');
if (env.isProduction) app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', join(root, 'src', 'views'));

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      fontSrc: ["'self'", 'data:'],
      imgSrc: ["'self'", 'data:'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      ...(env.isProduction ? { upgradeInsecureRequests: [] } : {}),
    },
  },
  crossOriginEmbedderPolicy: false,
}));
app.get('/health', (_req, res) => {
  res.type('text/plain').send('ok');
});
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(express.json({ limit: '100kb' }));
app.use(express.static(join(root, 'public'), {
  maxAge: env.isProduction ? '1d' : 0,
  index: false,
}));
app.use(session({
  name: 'masjid.sid',
  secret: env.sessionSecret,
  store: new SQLiteSessionStore(),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    maxAge: 8 * 60 * 60 * 1000,
  },
}));
app.use((req, res, next) => {
  res.locals.site = site;
  const whatsappMessage = "Assalamualaikum, saya ingin bertanya tentang Masjid Jami' Al Anwar";
  res.locals.whatsappUrl = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(whatsappMessage).replace(/'/g, '%27')}`;
  res.locals.csrfToken = generateCsrfToken(req);
  res.locals.currentPath = req.path;
  res.locals.adminUser = req.session.user || null;
  next();
});
app.use((req, res, next) => {
  if (req.method === 'POST' && (req.path === '/admin/berita'
    || req.path === '/admin/pengurus' || req.path.startsWith('/admin/pengurus/'))) return next();
  return csrfProtection(req, res, next);
});
app.use('/', publicRoutes);
app.use('/admin', adminRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
