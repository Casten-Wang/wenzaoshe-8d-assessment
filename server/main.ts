import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { isAbsolute, relative, resolve } from 'node:path';
import express from 'express';
import { createAssessmentApi } from './api';

const root = resolve(import.meta.dirname, '..');
const development = process.argv.includes('--dev');
const host = process.env.HOST || 'localhost';
const port = Number(process.env.PORT || (development ? 5173 : 4173));
const databasePath = resolve(root, process.env.ASSESSMENT_DB_PATH || '.local-data/assessments.sqlite');
const dist = resolve(root, 'dist');
const mentorPasscode = process.env.MENTOR_PASSCODE?.trim();

function isInside(path: string, directory: string) {
  const fromDirectory = relative(directory, path);
  return !isAbsolute(fromDirectory) && fromDirectory !== '..' && !fromDirectory.startsWith('../');
}

if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT 必须是有效的端口号。');
if (isInside(databasePath, dist) || isInside(databasePath, resolve(root, 'public'))) {
  throw new Error('SQLite 文件必须放在静态资源目录之外。');
}
if (!development && !existsSync(resolve(dist, 'index.html'))) {
  throw new Error('还没有生产构建，请先运行 npm run build。');
}
if (!development && (!mentorPasscode || mentorPasscode.length < 16)) {
  throw new Error('请配置至少 16 个字符的 MENTOR_PASSCODE，再启动生产服务。');
}

const app = express();
app.set('env', development ? 'development' : 'production');
app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === 'loopback' ? 'loopback' : false);
const server = createServer(app);
app.use('/api', createAssessmentApi(databasePath, mentorPasscode, process.env.COOKIE_SECURE === '1'));

if (development) {
  const { createServer: createViteServer, normalizePath } = await import('vite');
  const ignoredFiles = ['**/.local-data/**', `${normalizePath(databasePath)}*`];
  const vite = await createViteServer({
    root,
    server: {
      middlewareMode: true,
      hmr: { server },
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/server/**', '**/*.sqlite*', ...ignoredFiles],
      },
      watch: { ignored: ignoredFiles },
    },
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(dist));
}

server.listen(port, host, () => {
  const address = server.address();
  const boundPort = typeof address === 'object' && address ? address.port : port;
  console.log(`问造社 Ask-8D · http://${host.includes(':') ? `[${host}]` : host}:${boundPort}`);
});
