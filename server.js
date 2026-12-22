const express = require('express');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile, spawn } = require('child_process');
const net = require('net');
const { pathToFileURL } = require('url');
const { PRODUCTS } = require('./projiects/js/data.js');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'projiects');
const DEFAULT_DATA_FILE = path.join(ROOT, 'analysis', 'survey.json');
const TASTES = ['麻辣酸甜', '清甜多汁', '茶香回甘', '软糯香甜'];
const EXPERIENCES = ['果园采摘', '茶园品茗', '竹编研学', '泡菜工坊'];
const PAGES = [
  'index.html', 'heritage.html', 'fruit.html', 'guozihao.html',
  'brand.html', 'detail.html', 'sources.html', 'admin-login.html'
];
const ADMIN_COOKIE = 'ms_admin_token';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_LOGIN_FAILS = 8;
const FAIL_WINDOW_MS = 10 * 60 * 1000;

function sha256(text) {
  return crypto.createHash('sha256').update(String(text), 'utf8').digest();
}

function getCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) return decodeURIComponent(part.slice(eq + 1).trim());
  }
  return '';
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function findEdgeExe() {
  const candidates = [
    process.env.EDGE_PATH,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
  ].filter(Boolean);
  return candidates.find(p => fs.existsSync(p));
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const port = srv.address().port;
      srv.close(() => resolve(port));
    });
  });
}

function killProcessTree(pid) {
  return new Promise(resolve => {
    if (!pid) return resolve();
    execFile('taskkill', ['/pid', String(pid), '/T', '/F'], () => resolve());
  });
}

// 把 Python 生成的 HTML 报告用本机 Edge 无头浏览器渲染成 2 倍清晰度整页 PNG，无需安装第三方 npm 包
async function renderHtmlToPng(htmlFile, pngFile) {
  const edgeExe = findEdgeExe();
  if (!edgeExe) throw new Error('未找到 Microsoft Edge 浏览器，无法把报告渲染为 PNG 图片');
  const port = await getFreePort();
  const profDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ms-png-prof-'));
  const child = spawn(edgeExe, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
    '--remote-debugging-port=' + port, '--user-data-dir=' + profDir,
    '--window-size=1240,1000', 'about:blank'
  ], { stdio: 'ignore', windowsHide: true });

  let ws = null;
  try {
    let wsUrl = null;
    for (let i = 0; i < 50 && !wsUrl; i++) {
      await sleep(300);
      try {
        const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
        const page = targets.find(t => t.type === 'page');
        if (page && page.webSocketDebuggerUrl) wsUrl = page.webSocketDebuggerUrl;
      } catch (_) {}
    }
    if (!wsUrl) throw new Error('Edge 渲染服务启动超时，请重试');

    ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('连接 Edge 渲染服务超时')), 10000);
      ws.onopen = () => { clearTimeout(timer); resolve(); };
      ws.onerror = () => { clearTimeout(timer); reject(new Error('连接 Edge 渲染服务失败')); };
    });

    let nextId = 0;
    const pending = new Map();
    ws.onmessage = event => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

    const width = 1240;
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 2, mobile: false });
    await send('Page.navigate', { url: pathToFileURL(path.resolve(htmlFile)).href });

    let ready = false;
    for (let i = 0; i < 40 && !ready; i++) {
      await sleep(200);
      try {
        const r = await send('Runtime.evaluate', { expression: 'document.readyState', returnByValue: true });
        ready = r.result && r.result.value === 'complete';
      } catch (_) {}
    }
    await sleep(500);

    const heightRes = await send('Runtime.evaluate', {
      expression: 'Math.min(Math.ceil(Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)), 16000)',
      returnByValue: true
    });
    const fullHeight = Math.max(800, heightRes.result.value || 2000);
    await send('Emulation.setDeviceMetricsOverride', { width, height: fullHeight, deviceScaleFactor: 2, mobile: false });
    await sleep(300);

    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
    fs.writeFileSync(pngFile, Buffer.from(shot.data, 'base64'));
    if (!fs.existsSync(pngFile) || fs.statSync(pngFile).size < 1024) throw new Error('PNG 报告截图生成失败');
  } finally {
    if (ws) try { ws.close(); } catch (_) {}
    await killProcessTree(child.pid);
    try { fs.rmSync(profDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch (_) {}
  }
}

function createApp(options = {}) {
  const app = express();
  const dataFile = options.dataFile || process.env.SURVEY_DATA_FILE || DEFAULT_DATA_FILE;
  const adminUser = options.adminUser || process.env.ADMIN_USER || 'admin';
  const adminPassword = options.adminPassword || process.env.ADMIN_PASSWORD || 'ms123456';
  const expectedPassHash = sha256(adminPassword);
  const sessions = new Map();
  const loginFails = new Map();

  function isValidSession(req) {
    const token = getCookie(req, ADMIN_COOKIE);
    if (!token) return false;
    const session = sessions.get(token);
    if (!session) return false;
    if (session.expiresAt <= Date.now()) {
      sessions.delete(token);
      return false;
    }
    return true;
  }

  function requireAdminApi(req, res, next) {
    if (isValidSession(req)) return next();
    return res.status(401).json({ message: '请先登录管理员账号', needLogin: true });
  }

  function requireAdminPage(req, res, next) {
    if (isValidSession(req)) return next();
    return res.redirect('/admin-login.html?next=' + encodeURIComponent(req.originalUrl));
  }

  function readVotes() {
    try {
      const votes = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
      return Array.isArray(votes) ? votes : [];
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  }

  function saveVotes(votes) {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    const tempFile = `${dataFile}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(votes, null, 2), 'utf8');
    fs.renameSync(tempFile, dataFile);
  }

  function validateSurvey(body) {
    const input = body && typeof body === 'object' ? body : {};
    const data = {
      nickname: typeof input.nickname === 'string' ? input.nickname.trim() : '',
      favorite: typeof input.favorite === 'string' ? input.favorite : '',
      taste: typeof input.taste === 'string' ? input.taste : '',
      experience: Array.isArray(input.experience)
        ? [...new Set(input.experience.filter(item => typeof item === 'string'))]
        : [],
      email: typeof input.email === 'string' ? input.email.trim() : '',
      agree: input.agree === true
    };
    const errors = {};
    const favoriteIds = new Set(PRODUCTS.map(product => product.id));

    if (!data.nickname) errors.nickname = '请先填一个昵称';
    else if (data.nickname.length < 2 || data.nickname.length > 12) errors.nickname = '昵称需为 2–12 个字符';
    if (!favoriteIds.has(data.favorite)) errors.favorite = '请选一款有效的好物';
    if (!TASTES.includes(data.taste)) errors.taste = '请选一个口味偏好';
    if (!data.experience.length || data.experience.some(item => !EXPERIENCES.includes(item))) {
      errors.experience = '请至少选择一项有效体验';
    }
    if (data.email && (data.email.length > 100 || !/^[\w.-]+@[\w-]+(\.[\w-]+)+$/.test(data.email))) {
      errors.email = '邮箱格式不正确';
    }
    if (!data.agree) errors.agree = '需要勾选同意才能提交';

    return { data, errors };
  }

  function buildStats(votes) {
    const total = votes.length;
    const percent = count => total ? Math.round(count / total * 100) : 0;
    const favoriteCounts = {};
    votes.forEach(vote => {
      favoriteCounts[vote.favorite] = (favoriteCounts[vote.favorite] || 0) + 1;
    });

    const topFavorites = Object.entries(favoriteCounts)
      .map(([id, count]) => {
        const product = PRODUCTS.find(item => item.id === id);
        return { id, name: product ? product.name : id, count, percent: percent(count) };
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'))
      .slice(0, 3);

    return {
      total,
      topFavorites,
      tastes: TASTES.map(name => {
        const count = votes.filter(vote => vote.taste === name).length;
        return { name, count, percent: percent(count) };
      }),
      experiences: EXPERIENCES.map(name => {
        const count = votes.filter(vote => Array.isArray(vote.experience) && vote.experience.includes(name)).length;
        return { name, count, percent: percent(count) };
      })
    };
  }

  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, backend: 'Node.js + Express', frontend: 'Vue 3' });
  });

  app.get('/api/survey', (req, res) => {
    try {
      res.json(buildStats(readVotes()));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: '读取问卷统计失败，请稍后再试' });
    }
  });

  app.post('/api/survey', (req, res) => {
    const { data, errors } = validateSurvey(req.body);
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: '提交内容未通过校验', errors });
    }

    try {
      const votes = readVotes();
      const record = {
        id: crypto.randomUUID(),
        nickname: data.nickname,
        favorite: data.favorite,
        taste: data.taste,
        experience: data.experience,
        email: data.email,
        time: new Date().toISOString()
      };
      votes.push(record);
      saveVotes(votes);
      res.status(201).json({ message: '提交成功', stats: buildStats(votes) });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: '保存失败，请稍后再试' });
    }
  });

  // 调用 Python 分析脚本，node 只负责传文件路径与接收结果，不改动统计口径
  function runPythonAnalysis(extraArgs) {
    const scriptPath = path.join(ROOT, 'analysis', 'analyze_survey.py');
    const commands = [process.env.PYTHON_PATH, 'python', 'py', 'D:\\python\\python.exe'].filter(Boolean);
    const args = [scriptPath, '--input', dataFile, ...extraArgs];

    function tryCommand(index) {
      return new Promise((resolve, reject) => {
        if (index >= commands.length) {
          reject(new Error('未找到 Python 环境，请安装 Python 并加入 PATH'));
          return;
        }
        execFile(commands[index], args, {
          cwd: ROOT,
          encoding: 'utf8',
          timeout: 20000,
          maxBuffer: 10 * 1024 * 1024
        }, (err, stdout, stderr) => {
          if (err && err.code === 'ENOENT') {
            tryCommand(index + 1).then(resolve, reject);
            return;
          }
          if (err) {
            reject(new Error(`Python 分析运行失败：${(stderr || err.message).trim().slice(0, 300)}`));
            return;
          }
          resolve(stdout);
        });
      });
    }
    return tryCommand(0);
  }

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const failRecord = loginFails.get(ip);
    if (failRecord && failRecord.resetAt > now && failRecord.count >= MAX_LOGIN_FAILS) {
      return res.status(429).json({ message: '密码输错次数过多，请 10 分钟后再试' });
    }

    const input = req.body && typeof req.body === 'object' ? req.body : {};
    const username = typeof input.username === 'string' ? input.username.trim() : '';
    const password = typeof input.password === 'string' ? input.password : '';
    const passOk = password.length < 100 && crypto.timingSafeEqual(sha256(password), expectedPassHash);

    if (username !== adminUser || !passOk) {
      const count = failRecord && failRecord.resetAt > now ? failRecord.count + 1 : 1;
      loginFails.set(ip, { count, resetAt: now + FAIL_WINDOW_MS });
      return res.status(401).json({ message: '账号或密码不正确，请重新输入' });
    }

    loginFails.delete(ip);
    for (const [token, session] of sessions) {
      if (session.expiresAt <= now) sessions.delete(token);
    }
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { expiresAt: now + SESSION_TTL_MS, username: adminUser });
    res.setHeader('Set-Cookie', `${ADMIN_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_MS / 1000}`);
    res.json({ ok: true, username: adminUser });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = getCookie(req, ADMIN_COOKIE);
    if (token) sessions.delete(token);
    res.setHeader('Set-Cookie', `${ADMIN_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
    res.json({ ok: true });
  });

  app.get('/api/admin/me', (req, res) => {
    res.json({ loggedIn: isValidSession(req), username: adminUser });
  });

  app.get('/api/admin/analysis', requireAdminApi, async (req, res) => {
    const started = Date.now();
    try {
      const stdout = await runPythonAnalysis(['--json']);
      const report = JSON.parse(stdout);
      report.engine = {
        script: 'analysis/analyze_survey.py',
        elapsedMs: Date.now() - started
      };
      res.json(report);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: error.message || 'Python 分析暂时不可用' });
    }
  });

  app.get('/api/admin/report.png', requireAdminApi, async (req, res) => {
    const stamp = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const htmlFile = path.join(os.tmpdir(), `meishan-survey-report-${stamp}.html`);
    const pngFile = path.join(os.tmpdir(), `meishan-survey-report-${stamp}.png`);
    const cleanup = () => {
      for (const f of [htmlFile, pngFile]) {
        try { fs.rmSync(f, { force: true }); } catch (_) {}
      }
    };
    try {
      await runPythonAnalysis(['--html', htmlFile]);
      await renderHtmlToPng(htmlFile, pngFile);
      const filename = encodeURIComponent('眉山好物-Python数据分析报告.png');
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', `attachment; filename="report.png"; filename*=UTF-8''${filename}`);
      res.sendFile(pngFile, err => {
        cleanup();
        if (err) console.error(err);
      });
    } catch (error) {
      cleanup();
      console.error(error);
      if (!res.headersSent) res.status(500).json({ message: error.message || 'Python PNG 报告生成失败' });
    }
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ message: '接口不存在' });
  });

  app.use('/css', express.static(path.join(PUBLIC_DIR, 'css')));
  app.use('/js', express.static(path.join(PUBLIC_DIR, 'js')));
  app.use('/images', express.static(path.join(PUBLIC_DIR, 'images')));
  app.use('/media', express.static(path.join(PUBLIC_DIR, 'media')));
  app.get('/', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));
  app.get('/admin', (req, res) => res.redirect('/admin.html'));
  app.get('/admin-login', (req, res) => res.redirect('/admin-login.html'));
  app.get('/admin.html', requireAdminPage, (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'admin.html')));
  PAGES.forEach(page => {
    app.get(`/${page}`, (req, res) => res.sendFile(path.join(PUBLIC_DIR, page)));
  });

  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'JSON 格式不正确' });
    }
    next(err);
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '0.0.0.0';
  createApp().listen(port, host, () => {
    console.log(`眉山好物已启动：http://${host}:${port}/index.html`);
  });
}

module.exports = { createApp };
