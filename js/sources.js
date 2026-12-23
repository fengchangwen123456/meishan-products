Vue.createApp({
  data() {
    return {
      references: REFERENCES,
      mediaList: MEDIA,
      products: PRODUCTS,
      modelCredits: MODEL_CREDITS,
      backendInfo: "GitHub Pages 线上版：问卷提交与喜好统计已通过云端数据库运行；本机 Node 服务与 Python 分析后台请在电脑本地运行 npm start 体验"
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
        : "GitHub Pages 线上版：问卷提交与喜好统计已通过云端数据库运行；本机 Node 服务与 Python 分析后台请在电脑本地运行 npm start 体验";
    } catch (error) {
      this.backendInfo = "GitHub Pages 线上版：问卷提交与喜好统计已通过云端数据库运行；本机 Node 服务与 Python 分析后台请在电脑本地运行 npm start 体验";
    }
    this.$nextTick(initReveal);
  }
}).mount('#sourcesApp');
