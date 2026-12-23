function startTyper() {
  const el = document.getElementById('typer');
  if (!el) return;
  const words = el.dataset.words.split('|');
  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function tick() {
    const word = words[wordIndex];
    if (!deleting) {
      charIndex++;
      el.textContent = word.slice(0, charIndex);
      if (charIndex === word.length) {
        deleting = true;
        return setTimeout(tick, 1400);
      }
    } else {
      charIndex--;
      el.textContent = word.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      }
    }
    setTimeout(tick, deleting ? 90 : 180);
  }
  tick();
}

const StatBar = {
  props: { item: { type: Object, required: true } },
  template: `
    <li class="bar-item">
      <div class="bar-top">
        <span class="bar-name">{{ item.name }}</span>
        <span class="bar-val">{{ item.count }} 票 · {{ item.percent }}%</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" :style="{ width: item.percent + '%' }"></div>
      </div>
    </li>
  `
};

startTyper();
initNavToggle();

const homeApp = Vue.createApp({
  components: { ProductCard, StatBar },
  data() {
    const presetId = new URLSearchParams(window.location.search).get('favorite');
    const preset = PRODUCTS.find(product => product.id === presetId) || null;
    return {
      products: PRODUCTS,
      featuredIds: ['dongpo-paocai', 'hongya-lvcha', 'danling-buzhihuo', 'renshou-chunjian'],
      favoritePreset: preset,
      editingFavorite: false,
      form: {
        nickname: '',
        favorite: preset ? preset.id : '',
        taste: '',
        experience: [],
        email: '',
        agree: false
      },
      errors: {},
      stats: { total: 0, topFavorites: [], tastes: [], experiences: [] },
      statsMessage: '正在读取喜好统计…',
      submitting: false,
      formResult: '',
      formResultOk: false,
      pollTimer: null
    };
  },
  computed: {
    showPresetCard() {
      return Boolean(this.favoritePreset) && !this.editingFavorite;
    },
    presetImage() {
      return this.favoritePreset ? productImage(this.favoritePreset) : '';
    },
    categoryCards() {
      return Object.entries(CATEGORIES).map(([key, category]) => ({
        key,
        ...category,
        count: this.products.filter(product => product.category === key).length
      }));
    },
    featuredProducts() {
      return this.featuredIds
        .map(id => this.products.find(product => product.id === id))
        .filter(Boolean);
    },
    productGroups() {
      return Object.entries(CATEGORIES).map(([key, category]) => ({
        key,
        name: category.name,
        products: this.products.filter(product => product.category === key)
      }));
    },
    statsCountText() {
      if (this.statsMessage) return this.statsMessage;
      return this.stats.total
        ? `服务器已收到 ${this.stats.total} 份问卷 · 数据实时共享`
        : '还没有人参与，来做第一个吧～';
    }
  },
  methods: {
    editFavorite() {
      this.editingFavorite = true;
      this.$nextTick(() => {
        const select = document.getElementById('favorite');
        if (select) select.focus();
      });
    },
    clearForm() {
      this.form = {
        nickname: '',
        favorite: this.favoritePreset ? this.favoritePreset.id : '',
        taste: '',
        experience: [],
        email: '',
        agree: false
      };
      this.editingFavorite = false;
      this.errors = {};
    },
    handleReset() {
      this.clearForm();
      this.formResult = '';
      this.formResultOk = false;
    },
    validate() {
      const form = this.form;
      const errors = {};
      const nickname = form.nickname.trim();
      if (!nickname) errors.nickname = '请先填一个昵称';
      else if (nickname.length < 2 || nickname.length > 12) errors.nickname = '昵称需为 2–12 个字符';
      if (!form.favorite) errors.favorite = '请选一款你最喜欢的好物';
      if (!form.taste) errors.taste = '请选一个口味偏好';
      if (!form.experience.length) errors.experience = '至少选一项想体验的';
      if (form.email.trim() && !/^[\w.-]+@[\w-]+(\.[\w-]+)+$/.test(form.email.trim())) {
        errors.email = '邮箱格式不对，检查一下（或留空）';
      }
      if (!form.agree) errors.agree = '需要勾选同意才能提交哦';
      return errors;
    },
    cloudSurveyConfig() {
      const cfg = window.MS_CLOUD_CONFIG;
      return window.MS_STATIC_PAGES && cfg && cfg.url && cfg.anonKey ? cfg : null;
    },
    async loadStats() {
      const cloud = this.cloudSurveyConfig();
      try {
        const response = cloud
          ? await fetch(`${cloud.url}/rest/v1/rpc/survey_stats`, {
              method: 'POST',
              headers: { apikey: cloud.anonKey, Authorization: `Bearer ${cloud.anonKey}`, 'Content-Type': 'application/json' },
              body: '{}'
            })
          : await fetch('/api/survey', { cache: 'no-store' });
        if (!response.ok) throw new Error('stats request failed');
        this.stats = await response.json();
        this.statsMessage = '';
      } catch (error) {
        this.statsMessage = cloud ? '云端统计暂时加载失败，稍后会自动重试' : '暂时连不上统计接口，请通过 npm start 启动网站';
      }
    },
    async submitSurvey() {
      this.errors = this.validate();
      this.formResult = '';
      this.formResultOk = false;
      if (Object.keys(this.errors).length) {
        this.formResult = '还有几处没填对，看看字段下方的提示～';
        return;
      }

      this.submitting = true;
      const cloud = this.cloudSurveyConfig();
      if (cloud) {
        try {
          const nickname = this.form.nickname.trim();
          const response = await fetch(`${cloud.url}/rest/v1/survey_responses`, {
            method: 'POST',
            headers: {
              apikey: cloud.anonKey,
              Authorization: `Bearer ${cloud.anonKey}`,
              'Content-Type': 'application/json',
              Prefer: 'return=minimal'
            },
            body: JSON.stringify({
              nickname,
              favorite: this.form.favorite,
              taste: this.form.taste,
              experience: [...new Set(this.form.experience)],
              email: this.form.email.trim()
            })
          });
          if (!response.ok) throw new Error('cloud submit failed');
          await this.loadStats();
          this.clearForm();
          this.formResult = `提交成功！谢谢你，${nickname}，数据已保存到云端数据库，统计已实时更新 ✨`;
          this.formResultOk = true;
        } catch (error) {
          this.formResult = '云端网络有点慢，提交没有成功，请稍后再试一次';
          this.formResultOk = false;
        } finally {
          this.submitting = false;
        }
        return;
      }
      try {
        const payload = {
          ...this.form,
          nickname: this.form.nickname.trim(),
          email: this.form.email.trim()
        };
        const response = await fetch('/api/survey', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const raw = await response.text();
        let result;
        try {
          result = JSON.parse(raw);
        } catch (error) {
          throw new Error(`当前是静态预览地址（${location.host}），没有连接问卷后端。请改用 http://127.0.0.1:3000/index.html 打开后再提交`);
        }
        if (!response.ok) {
          if (result.errors) this.errors = result.errors;
          throw new Error(result.message || '提交失败');
        }

        const nickname = this.form.nickname.trim();
        this.stats = result.stats;
        this.statsMessage = '';
        this.clearForm();
        this.formResult = `提交成功！谢谢你，${nickname}，数据已保存到服务器，统计已更新 ✨`;
        this.formResultOk = true;
      } catch (error) {
        this.formResult = error.message === 'Failed to fetch'
          ? '连不上服务器，请确认通过 npm start 启动网站后再提交'
          : error.message;
      } finally {
        this.submitting = false;
      }
    }
  },
  mounted() {
    this.loadStats();
    this.pollTimer = setInterval(this.loadStats, 15000);
    const scrollToHash = () => {
      if (!location.hash) return;
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!target) return;
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      const top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo(0, Math.max(0, top));
      root.style.scrollBehavior = previous;
    };
    this.$nextTick(() => {
      initReveal();
      scrollToHash();
      setTimeout(scrollToHash, 100);
    });
    window.addEventListener('load', () => setTimeout(scrollToHash, 50), { once: true });
  },
  beforeUnmount() {
    clearInterval(this.pollTimer);
  }
});

homeApp.mount('#homeApp');
