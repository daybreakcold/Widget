/**
 * ImagePreview 图片预览
 */

const WImagePreview = {
  name: 'WImagePreview',
  props: {
    images: { type: Array, default: () => [] },
    startPosition: { type: Number, default: 0 },
    showIndex: { type: Boolean, default: true },
    showIndicators: Boolean,
    loop: { type: Boolean, default: true },
    closeOnClickOverlay: { type: Boolean, default: true },
    closeIconPosition: { type: String, default: 'top-right' },
    minZoom: { type: Number, default: 1/3 },
    maxZoom: { type: Number, default: 3 }
  },
  data() {
    return {
      visible: false,
      currentIndex: this.startPosition,
      scale: 1,
      translateX: 0,
      translateY: 0
    };
  },
  computed: {
    currentImage() {
      return this.images[this.currentIndex];
    },
    imageStyle() {
      return {
        transform: `scale(${this.scale}) translate(${this.translateX}px, ${this.translateY}px)`
      };
    }
  },
  methods: {
    open(index = 0) {
      this.currentIndex = index;
      this.visible = true;
      this.resetZoom();
      this.$emit('open', index);
    },
    close() {
      this.visible = false;
      this.$emit('close');
    },
    prev() {
      if (this.currentIndex > 0) {
        this.currentIndex--;
      } else if (this.loop) {
        this.currentIndex = this.images.length - 1;
      }
      this.resetZoom();
      this.$emit('change', this.currentIndex);
    },
    next() {
      if (this.currentIndex < this.images.length - 1) {
        this.currentIndex++;
      } else if (this.loop) {
        this.currentIndex = 0;
      }
      this.resetZoom();
      this.$emit('change', this.currentIndex);
    },
    zoomIn() {
      this.scale = Math.min(this.scale * 1.5, this.maxZoom);
    },
    zoomOut() {
      this.scale = Math.max(this.scale / 1.5, this.minZoom);
    },
    resetZoom() {
      this.scale = 1;
      this.translateX = 0;
      this.translateY = 0;
    },
    handleOverlayClick() {
      if (this.closeOnClickOverlay) this.close();
    },
    handleKeydown(e) {
      if (!this.visible) return;
      switch (e.keyCode) {
        case 37: this.prev(); break;
        case 39: this.next(); break;
        case 27: this.close(); break;
        case 187: case 107: this.zoomIn(); break;
        case 189: case 109: this.zoomOut(); break;
      }
    },
    handleWheel(e) {
      e.preventDefault();
      if (e.deltaY < 0) this.zoomIn();
      else this.zoomOut();
    }
  },
  mounted() {
    document.addEventListener('keydown', this.handleKeydown);
  },
  beforeDestroy() {
    document.removeEventListener('keydown', this.handleKeydown);
  },
  render(h) {
    if (!this.visible) return null;

    const closeBtn = h('span', {
      class: ['w-image-preview__close', `is-${this.closeIconPosition}`],
      on: { click: this.close }
    }, '×');

    const indexIndicator = this.showIndex ? h('div', { class: 'w-image-preview__index' },
      `${this.currentIndex + 1} / ${this.images.length}`
    ) : null;

    const prevBtn = h('span', { class: 'w-image-preview__prev', on: { click: this.prev } }, '‹');
    const nextBtn = h('span', { class: 'w-image-preview__next', on: { click: this.next } }, '›');

    const image = h('img', {
      class: 'w-image-preview__image',
      style: this.imageStyle,
      attrs: { src: this.currentImage },
      on: {
        click: e => e.stopPropagation(),
        wheel: this.handleWheel
      }
    });

    const toolbar = h('div', { class: 'w-image-preview__toolbar' }, [
      h('span', { class: 'w-image-preview__tool', on: { click: this.zoomOut } }, '−'),
      h('span', { class: 'w-image-preview__tool', on: { click: this.resetZoom } }, '⟲'),
      h('span', { class: 'w-image-preview__tool', on: { click: this.zoomIn } }, '+')
    ]);

    const indicators = this.showIndicators ? h('div', { class: 'w-image-preview__indicators' },
      this.images.map((_, index) => h('span', {
        class: ['w-image-preview__indicator', { 'is-active': index === this.currentIndex }],
        key: index,
        on: { click: () => { this.currentIndex = index; this.resetZoom(); } }
      }))
    ) : null;

    return h('div', { class: 'w-image-preview', on: { click: this.handleOverlayClick } }, [
      h('div', { class: 'w-image-preview__overlay' }),
      closeBtn,
      indexIndicator,
      prevBtn,
      nextBtn,
      h('div', { class: 'w-image-preview__content' }, [image]),
      toolbar,
      indicators
    ]);
  }
};

// Service function
WImagePreview.service = function(options = {}) {
  if (typeof options === 'string' || Array.isArray(options)) {
    options = { images: Array.isArray(options) ? options : [options] };
  }
  // In real implementation, create Vue instance and mount
  console.log('ImagePreview service called with:', options);
};

WImagePreview.install = function(Vue) {
  Vue.component(WImagePreview.name, WImagePreview);
  Vue.prototype.$imagePreview = WImagePreview.service;
};

export default WImagePreview;
