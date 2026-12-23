// 生成 GitHub Pages 纯静态发布目录 dist-pages/（仅用于线上静态展示，不修改 projiects/ 本地源码）
// 用法：node scripts/build-gh-pages.cjs
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'projiects');
const OUT = path.join(ROOT, 'dist-pages');

const BACKEND_NOTE = 'GitHub Pages 线上版：问卷提交与喜好统计已通过云端数据库运行；本机 Node 服务与 Python 分析后台请在电脑本地运行 npm start 体验';

function replaceOnce(text, from, to, label) {
  const count = text.split(from).length - 1;
  if (count !== 1) throw new Error(`${label}: expected 1 match, got ${count}`);
  return text.replace(from, to);
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
copyDir(SRC, OUT);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '', 'utf8');

// 1. 首页问卷：main.js 已原生支持静态模式下走 Supabase 云端数据库提交与读取汇总统计，无需改包

// 2. 资料与来源页：后端检测栏直接显示静态说明，不去请求 /api/health
let sourcesJs = fs.readFileSync(path.join(OUT, 'js/sources.js'), 'utf8');
sourcesJs = replaceOnce(sourcesJs, "'正在检测后端连接…'", JSON.stringify(BACKEND_NOTE), 'sources initial');
sourcesJs = replaceOnce(sourcesJs, "'接口返回异常'", JSON.stringify(BACKEND_NOTE), 'sources non-ok');
sourcesJs = replaceOnce(sourcesJs, "'未连接（请使用 npm start 启动 Node 服务器）'", JSON.stringify(BACKEND_NOTE), 'sources catch');
fs.writeFileSync(path.join(OUT, 'js/sources.js'), sourcesJs, 'utf8');

// 3. 管理员相关：静态站点无服务端会话鉴权，admin.html 直接跳转到带说明的登录页
let adminHtml = fs.readFileSync(path.join(OUT, 'admin.html'), 'utf8');
adminHtml = replaceOnce(adminHtml, '</head>', '  <meta http-equiv="refresh" content="0;url=admin-login.html">\n</head>', 'admin redirect');
fs.writeFileSync(path.join(OUT, 'admin.html'), adminHtml, 'utf8');

// 4. 全站 HTML 在 <head> 最前面注入静态标记脚本；页脚管理员入口统一指向登录说明页
for (const name of fs.readdirSync(OUT).filter(f => f.endsWith('.html'))) {
  const file = path.join(OUT, name);
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace('<head>', '<head>\n  <script src="js/static-demo.js"></script>');
  html = html.split('href="admin.html"').join('href="admin-login.html"');
  fs.writeFileSync(file, html, 'utf8');
}

fs.writeFileSync(path.join(OUT, 'js/static-demo.js'), `// GitHub Pages 静态展示版提示（仅存在于 Pages 发布构建，不影响本地完整版）
window.MS_STATIC_PAGES = true;
(function () {
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form && form.closest && form.closest('#loginApp')) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  document.addEventListener('DOMContentLoaded', function () {
    var app = document.getElementById('loginApp');
    if (!app) return;
    var box = document.createElement('div');
    box.style.cssText = 'margin:0 0 16px;padding:12px 14px;border-radius:10px;background:#f6efe3;color:#5b7263;font-size:13px;line-height:1.65;';
    box.textContent = ${JSON.stringify('当前为 GitHub Pages 静态展示网站：管理员登录与 Python 后台分析依赖本地 Node/Python 服务，线上不执行账号验证或保存密码。完整后台请在电脑本地运行 npm start 后访问 http://localhost:3000/admin-login.html 体验。')};
    var form = app.querySelector('form');
    if (form && form.parentNode) form.parentNode.insertBefore(box, form);
    else app.insertBefore(box, app.firstChild);
  });
})();
`, 'utf8');

console.log('dist-pages built at', OUT);
