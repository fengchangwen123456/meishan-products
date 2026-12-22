// 管理员数据分析看板：只负责把 Python 返回的结果画出来，不在 JS 里重新算统计口径
const DONUT_COLORS = ['#3c8c50', '#f0a83b', '#7ab648', '#d96b43'];

Vue.createApp({
  data() {
    return {
      report: null,
      loading: false,
      downloadingPng: false,
      error: '',
      showAllRanking: false
    };
  },
  computed: {
    statusBadgeText() {
      if (this.loading) return 'Python 正在运行分析…';
      if (this.error) return '分析接口异常';
      return 'Python 3 实时分析已连接';
    },
    visibleRanking() {
      if (!this.report) return [];
      return this.showAllRanking ? this.report.favoriteRanking : this.report.favoriteRanking.slice(0, 10);
    },
    topTaste() {
      if (!this.report) return null;
      const active = this.report.tasteStats.filter(item => item.count > 0);
      return active.length ? active.reduce((a, b) => (b.count > a.count ? b : a)) : null;
    },
    donutSegments() {
      if (!this.report) return [];
      const radius = 54;
      const circumference = 2 * Math.PI * radius;
      let offset = 0;
      return this.report.tasteStats.map((item, index) => {
        const length = item.percent / 100 * circumference;
        const seg = {
          ...item,
          color: DONUT_COLORS[index % DONUT_COLORS.length],
          dash: `${length.toFixed(2)} ${Math.max(circumference - length, 0).toFixed(2)}`,
          offset: (-offset).toFixed(2)
        };
        offset += length;
        return seg;
      });
    },
    maxDaily() {
      if (!this.report || !this.report.dailyTrend.length) return 1;
      return Math.max(1, ...this.report.dailyTrend.map(item => item.count));
    }
  },
  methods: {
    crossSummary(cross) {
      return cross.top3.map(item => `${item.name}(${item.count}票)`).join('、');
    },
    goToLogin() {
      const back = location.pathname + location.search;
      window.location.replace('/admin-login.html?next=' + encodeURIComponent(back));
    },
    async logout() {
      try {
        await fetch('/api/admin/logout', { method: 'POST' });
      } finally {
        this.report = null;
        window.location.replace('/admin-login.html');
      }
    },
    async loadReport() {
      this.loading = true;
      this.error = '';
      try {
        const response = await fetch('/api/admin/analysis', { cache: 'no-store' });
        if (response.status === 401) {
          this.goToLogin();
          return;
        }
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || '读取 Python 分析结果失败');
        this.report = result;
      } catch (err) {
        this.error = err.message === 'Failed to fetch'
          ? '连不上 Node 服务器，请确认通过 npm start 或「一键启动网站.bat」启动网站'
          : err.message;
      } finally {
        this.loading = false;
      }
    },
    async downloadPng() {
      if (this.downloadingPng) return;
      this.downloadingPng = true;
      this.error = '';
      try {
        const response = await fetch('/api/admin/report.png', { cache: 'no-store' });
        if (response.status === 401) {
          this.goToLogin();
          return;
        }
        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result.message || 'PNG 报告生成失败');
        }
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = '眉山好物-Python数据分析报告.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      } catch (err) {
        this.error = err.message === 'Failed to fetch' ? '连不上服务器，PNG 报告下载失败' : err.message;
      } finally {
        this.downloadingPng = false;
      }
    }
  },
  mounted() {
    document.title = '管理员数据分析看板 · 眉山好物';
    initNavToggle();
    this.loadReport();
  }
}).mount('#adminApp');
