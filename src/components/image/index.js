/**
 * Image 图片组件
 */

const WImage = {
  name: 'WImage',
  props: {
    src: String,
    alt: String,
    fit: { type: String, default: 'fill', validator: v => ['fill', 'contain', 'cover', 'none', 'scale-down'].includes(v) },
    lazy: Boolean,
    scrollContainer: [String, Object],
    previewSrcList: Array,
    zIndex: { type: Number, default: 2000 },
    placeholder: String,
    error: String
  },
  data() {
    return { loading: true, hasError: false, showPreview: false, currentPreviewIndex: 0 };
  },
  computed: {
    imageStyle() {
      return { objectFit: this.fit };
    },
    isPreviewable() {
      return this.previewSrcList && this.previewSrcList.length > 0;
    }
  },
  watch: {
    src() { this.loadImage(); }
  },
  mounted() {
    if (this.lazy) {
      this.setupLazyLoad();
    } else {
      this.loadImage();
    }
  },
  methods: {
    loadImage() {
      this.loading = true;
      this.hasError = false;
      const img = new Image();
      img.onload = () => { this.loading = false; };
      img.onerror = () => { this.loading = false; this.hasError = true; this.$emit('error'); };
      img.src = this.src;
    },
    setupLazyLoad() {
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
          if (entries[0].isIntersecting) {
            this.loadImage();
            observer.disconnect();
          }
        });
        observer.observe(this.$el);
      } else {
        this.loadImage();
      }
    },
    handleClick() {
      if (this.isPreviewable) {
        this.currentPreviewIndex = this.previewSrcList.indexOf(this.src);
        if (this.currentPreviewIndex < 0) this.currentPreviewIndex = 0;
        this.showPreview = true;
      }
      this.$emit('click');
    },
    closePreview() {
      this.showPreview = false;
    },
    prevImage() {
      this.currentPreviewIndex = (this.currentPreviewIndex - 1 + this.previewSrcList.length) % this.previewSrcList.length;
    },
    nextImage() {
      this.currentPreviewIndex = (this.currentPreviewIndex + 1) % this.previewSrcList.length;
    }
  },
  render(h) {
    let content;
    if (this.loading) {
      content = this.$slots.placeholder || h('div', { class: 'w-image__placeholder' }, this.placeholder || '加载中...');
    } else if (this.hasError) {
      content = this.$slots.error || h('div', { class: 'w-image__error' }, this.error || '加载失败');
    } else {
      content = h('img', {
        class: 'w-image__inner',
        style: this.imageStyle,
        attrs: { src: this.src, alt: this.alt },
        on: { click: this.handleClick }
      });
    }

    const preview = this.showPreview ? h('div', {
      class: 'w-image-preview',
      style: { zIndex: this.zIndex },
      on: { click: this.closePreview }
    }, [
      h('span', { class: 'w-image-preview__close', on: { click: this.closePreview } }, '×'),
      h('span', { class: 'w-image-preview__prev', on: { click: e => { e.stopPropagation(); this.prevImage(); } } }, '‹'),
      h('span', { class: 'w-image-preview__next', on: { click: e => { e.stopPropagation(); this.nextImage(); } } }, '›'),
      h('img', { class: 'w-image-preview__img', attrs: { src: this.previewSrcList[this.currentPreviewIndex] }, on: { click: e => e.stopPropagation() } })
    ]) : null;

    return h('div', { class: ['w-image', { 'is-loading': this.loading, 'is-error': this.hasError }] }, [content, preview]);
  }
};

WImage.install = function(Vue) { Vue.component(WImage.name, WImage); };
export default WImage;
