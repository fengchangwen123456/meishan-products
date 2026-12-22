Vue.createApp({
  data() {
    return {
      references: REFERENCES,
      mediaList: MEDIA,
      products: PRODUCTS,
      modelCredits: MODEL_CREDITS,
      backendInfo: '正在检测后端连接…'
    };
  },
  computed: {
    productCredits() {
      return this.products.map(product => ({
        ...product,
        image: productImage(product),
        credit: IMAGE_CREDITS[product.id]
      }));
    },
    pageCredits() {
      return PAGE_IMAGE_CREDITS;
    }
  },
  methods: {
    referenceNumber(index) {
      return String(index + 1).padStart(2, '0');
    }
  },
  async mounted() {
    initNavToggle();
    try {
      const response = await fetch('/api/health', { cache: 'no-store' });
      const result = await response.json();
      this.backendInfo = response.ok && result.ok
        ? `连接正常 · 前端 ${result.frontend} / 后端 ${result.backend}`
        : '接口返回异常';
    } catch (error) {
      this.backendInfo = '未连接（请使用 npm start 启动 Node 服务器）';
    }
    this.$nextTick(initReveal);
  }
}).mount('#sourcesApp');
