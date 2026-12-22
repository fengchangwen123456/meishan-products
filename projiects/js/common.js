// ========== 公共函数 common.js：各页面共用 ==========

function productImage(p) {
  return p.image || `images/products/${p.id}.jpg`;
}

function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('show'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('show');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach(el => io.observe(el));
}

function initNavToggle() {
  const btn = document.getElementById('navToggle');
  const nav = document.getElementById('navLinks');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
}

// ========== 回到顶部按钮：6 个页面共用 ==========
// 页面滚动超过 400px 就显示按钮，点击后平滑滚回顶部
const topBtn = document.getElementById('topBtn');
if (topBtn) {
  window.addEventListener('scroll', function () {
    topBtn.classList.toggle('show', window.scrollY > 400);
  });
  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}