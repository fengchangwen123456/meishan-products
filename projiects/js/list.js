const currentCat = document.body.dataset.cat;
const category = CATEGORIES[currentCat];
document.title = `${category.name} · 眉山好物`;

Vue.createApp({
  components: { ProductCard },
  data() {
    return {
      currentCat,
      category,
      categories: CATEGORIES,
      products: PRODUCTS,
      keyword: ''
    };
  },
  computed: {
    filteredProducts() {
      const word = this.keyword.trim().toLowerCase();
      return this.products.filter(product => {
        if (product.category !== this.currentCat) return false;
        const text = [product.name, product.brief, product.origin, ...product.tags]
          .join(' ').toLowerCase();
        return text.includes(word);
      });
    },
    countText() {
      const word = this.keyword.trim();
      return word
        ? `在「${this.category.short}」中找到 ${this.filteredProducts.length} 款与“${word}”相关的好物`
        : `本栏目共 ${this.filteredProducts.length} 款好物，点击卡片可查看完整名片`;
    }
  },
  mounted() {
    initNavToggle();
    this.$nextTick(initReveal);
  }
}).mount('#listApp');
