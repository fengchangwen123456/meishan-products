const ProductCard = {
  name: 'ProductCard',
  props: {
    product: { type: Object, required: true }
  },
  computed: {
    image() {
      return productImage(this.product);
    },
    detailUrl() {
      return `detail.html?id=${this.product.id}`;
    }
  },
  template: `
    <a class="product-card" :href="detailUrl">
      <div class="card-media">
        <img :src="image" :alt="product.name + '实拍图'" loading="lazy">
      </div>
      <div class="card-body">
        <div class="tag-row">
          <span class="tag" v-for="tag in product.tags" :key="tag">{{ tag }}</span>
        </div>
        <h3>{{ product.name }}</h3>
        <p>{{ product.brief }}</p>
        <div class="card-foot">
          <span class="season">🗓 {{ product.season }}</span>
          <span class="more">查看详情 →</span>
        </div>
      </div>
    </a>
  `
};
