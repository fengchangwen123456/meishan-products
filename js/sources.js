Vue.createApp({
  data() {
    return {
      references: REFERENCES,
      mediaList: MEDIA,
      products: PRODUCTS,
      modelCredits: MODEL_CREDITS,
      backendInfo: "当前为 GitHub Pages 纯静态展示版，未连接本地 Node 后端（问卷存储与 Python 分析后台请通过 npm start 在本地运行）"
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
        : "当前为 GitHub Pages 纯静态展示版，未连接本地 Node 后端（问卷存储与 Python 分析后台请通过 npm start 在本地运行）";
    } catch (error) {
      this.backendInfo = "当前为 GitHub Pages 纯静态展示版，未连接本地 Node 后端（问卷存储与 Python 分析后台请通过 npm start 在本地运行）";
    }
    this.$nextTick(initReveal);
  }
}).mount('#sourcesApp');
