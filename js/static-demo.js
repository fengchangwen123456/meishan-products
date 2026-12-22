// GitHub Pages 静态展示版提示（仅存在于 Pages 发布构建，不影响本地完整版）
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
    box.textContent = "当前为 GitHub Pages 静态展示网站：管理员登录与 Python 后台分析依赖本地 Node/Python 服务，线上不执行账号验证或保存密码。完整后台请在电脑本地运行 npm start 后访问 http://localhost:3000/admin-login.html 体验。";
    var form = app.querySelector('form');
    if (form && form.parentNode) form.parentNode.insertBefore(box, form);
    else app.insertBefore(box, app.firstChild);
  });
})();
