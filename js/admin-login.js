// 管理员登录页：向 /api/admin/login 验证身份，成功后由服务端写入 HttpOnly 会话 Cookie
Vue.createApp({
  data() {
    return {
      username: '',
      password: '',
      showPassword: false,
      submitting: false,
      error: '',
      demoUser: 'admin',
      demoPass: 'ms123456'
    };
  },
  computed: {
    safeNext() {
      const raw = new URLSearchParams(window.location.search).get('next') || '/admin.html';
      if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/admin-login')) {
        return '/admin.html';
      }
      return raw;
    }
  },
  methods: {
    fillDemo() {
      this.username = this.demoUser;
      this.password = this.demoPass;
      this.error = '';
    },
    async submitLogin() {
      this.error = '';
      if (!this.username.trim() || !this.password) {
        this.error = '请输入管理员账号和密码';
        return;
      }
      this.submitting = true;
      try {
        const response = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: this.username.trim(), password: this.password })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || '登录失败，请稍后再试');
        this.password = '';
        window.location.replace(this.safeNext);
      } catch (err) {
        this.error = err.message === 'Failed to fetch' ? '连不上服务器，请确认网站服务已启动' : err.message;
      } finally {
        this.submitting = false;
      }
    }
  },
  async mounted() {
    document.title = '管理员登录 · 眉山好物';
    // 已经登录过就直接进入后台，不重复要求登录
    try {
      const response = await fetch('/api/admin/me', { cache: 'no-store' });
      if (response.ok) {
        const result = await response.json();
        if (result.loggedIn) window.location.replace(this.safeNext);
      }
    } catch (err) {
      // 接口暂时不可达时仍展示登录框，让用户可手动提交
    }
  }
}).mount('#loginApp');
