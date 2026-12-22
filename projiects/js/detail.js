const DETAIL_MODELS = {
  'qingshen-ningmenggan': {
    tabLabel: '果形 3D 参考',
    src: 'media/models/lemon/lemon_1k.gltf',
    poster: 'images/models/lemon.jpg',
    alt: '柠檬三维模型，辅助观察相近柑橘果形',
    caption: '通用柠檬模型，辅助观察柑橘果形与表皮，非青神柠檬柑实拍扫描',
    author: 'Kuutti Siitonen',
    url: 'https://polyhaven.com/a/lemon',
    orbit: '32deg 72deg 120%',
    mobileOrbit: '32deg 72deg 125%'
  },
  'hongya-lvcha': {
    tabLabel: '茶器 3D 场景',
    src: 'media/models/tea_set_01/tea_set_01_1k.gltf',
    poster: 'images/models/tea-set.jpg',
    alt: '茶具三维模型，展示品茗器具的立体场景',
    caption: '通用茶具模型，辅助呈现品茗场景，不特指洪雅绿茶专用茶具',
    author: 'Rico Cilliers、James Ray Cock 等',
    url: 'https://polyhaven.com/a/tea_set_01',
    orbit: '38deg 72deg 88%',
    mobileOrbit: '38deg 72deg 112%'
  },
  'qingshen-zhubian': {
    tabLabel: '编织 3D 结构',
    src: 'media/models/wicker_basket_01/wicker_basket_01_1k.gltf',
    poster: 'images/models/basket.jpg',
    alt: '编织篮三维模型，辅助观察编织器物结构',
    caption: '通用编织篮模型，辅助观察编织结构，非青神竹编代表作扫描',
    author: 'Kuutti Siitonen',
    url: 'https://polyhaven.com/a/wicker_basket_01',
    orbit: '30deg 70deg 110%',
    mobileOrbit: '30deg 70deg 120%'
  }
};

let modelViewerElement = null;
let modelViewerScriptPromise = null;

function loadModelViewerScript() {
  if (window.customElements && customElements.get('model-viewer')) return Promise.resolve();
  if (modelViewerScriptPromise) return modelViewerScriptPromise;
  modelViewerScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'js/vendor/model-viewer.min.js';
    script.onload = () => customElements.whenDefined('model-viewer').then(resolve, reject);
    script.onerror = () => reject(new Error('3D 组件加载失败'));
    document.head.appendChild(script);
  });
  return modelViewerScriptPromise;
}

Vue.createApp({
  data() {
    const id = new URLSearchParams(location.search).get('id');
    return {
      product: PRODUCTS.find(item => item.id === id) || null,
      viewMode: 'photo',
      modelAuto: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      modelLoaded: false,
      modelStatus: '正在准备 3D 模型…'
    };
  },
  computed: {
    category() {
      return this.product ? CATEGORIES[this.product.category] : null;
    },
    credit() {
      return this.product ? IMAGE_CREDITS[this.product.id] : null;
    },
    modelConfig() {
      return this.product ? DETAIL_MODELS[this.product.id] || null : null;
    },
    related() {
      if (!this.product) return [];
      return PRODUCTS
        .filter(item => item.category === this.product.category && item.id !== this.product.id)
        .slice(0, 4);
    }
  },
  methods: {
    image(product) {
      return productImage(product);
    },
    cameraOrbit() {
      return window.innerWidth <= 560 ? this.modelConfig.mobileOrbit : this.modelConfig.orbit;
    },
    showPhoto() {
      this.viewMode = 'photo';
      if (modelViewerElement) modelViewerElement.removeAttribute('auto-rotate');
    },
    showModel() {
      if (!this.modelConfig) return;
      this.viewMode = 'model';
      this.$nextTick(() => this.ensureModel());
    },
    async ensureModel() {
      if (!this.modelConfig) return;
      if (modelViewerElement) {
        if (this.modelAuto) modelViewerElement.setAttribute('auto-rotate', '');
        return;
      }
      try {
        this.modelLoaded = false;
        this.modelStatus = '首次查看正在加载 3D 组件…';
        await loadModelViewerScript();
        if (this.viewMode !== 'model' || modelViewerElement) {
          if (modelViewerElement && this.modelAuto) modelViewerElement.setAttribute('auto-rotate', '');
          return;
        }

        const config = this.modelConfig;
        const viewer = document.createElement('model-viewer');
        viewer.id = 'detailModelViewer';
        viewer.setAttribute('alt', config.alt);
        viewer.setAttribute('poster', config.poster);
        viewer.setAttribute('camera-controls', '');
        viewer.setAttribute('touch-action', 'pan-y');
        viewer.setAttribute('interaction-prompt', 'none');
        viewer.setAttribute('shadow-intensity', '0.85');
        viewer.setAttribute('shadow-softness', '0.8');
        viewer.setAttribute('environment-image', 'neutral');
        viewer.setAttribute('exposure', '1.05');
        viewer.setAttribute('rotation-per-second', '24deg');
        viewer.setAttribute('auto-rotate-delay', '800');
        viewer.setAttribute('min-camera-orbit', 'auto auto 60%');
        viewer.setAttribute('max-camera-orbit', 'auto auto 220%');
        viewer.setAttribute('camera-orbit', this.cameraOrbit());
        viewer.setAttribute('field-of-view', '32deg');
        if (this.modelAuto) viewer.setAttribute('auto-rotate', '');
        viewer.addEventListener('progress', event => {
          const value = event.detail && event.detail.totalProgress;
          if (!this.modelLoaded && typeof value === 'number') {
            this.modelStatus = `正在加载 3D 模型… ${Math.round(value * 100)}%`;
          }
        });
        viewer.addEventListener('load', () => {
          this.modelLoaded = true;
          this.applyModelCamera(viewer);
        });
        viewer.addEventListener('error', () => {
          this.modelLoaded = false;
          this.modelStatus = '模型暂时加载失败，请切回实拍或稍后重试';
        });

        modelViewerElement = viewer;
        document.getElementById('detailModelViewport').appendChild(viewer);
        viewer.setAttribute('src', config.src);
        this.modelStatus = '正在加载 3D 模型…';
      } catch (error) {
        this.modelStatus = '3D 功能暂时不可用，请继续使用产品实拍图';
      }
    },
    applyModelCamera(viewer) {
      const target = viewer || modelViewerElement;
      if (!target || !this.modelConfig) return;
      if (typeof target.resetTurntableRotation === 'function') target.resetTurntableRotation();
      target.cameraOrbit = this.cameraOrbit();
      target.fieldOfView = '32deg';
      if (typeof target.jumpCameraToGoal === 'function') target.jumpCameraToGoal();
    },
    toggleModelAuto() {
      this.modelAuto = !this.modelAuto;
      if (!modelViewerElement) return;
      modelViewerElement.toggleAttribute('auto-rotate', this.modelAuto);
    },
    resetModelCamera() {
      this.applyModelCamera();
    }
  },
  mounted() {
    document.title = this.product ? `${this.product.name} · 眉山好物` : '未找到好物 · 眉山好物';
    initNavToggle();
    this.$nextTick(initReveal);
  }
}).mount('#detailApp');
