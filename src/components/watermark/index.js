/**
 * Watermark 水印组件
 */

const WWatermark = {
  name: 'WWatermark',
  props: {
    content: { type: [String, Array], default: '' },
    width: { type: Number, default: 120 },
    height: { type: Number, default: 64 },
    rotate: { type: Number, default: -22 },
    zIndex: { type: Number, default: 9 },
    image: String,
    font: { type: Object, default: () => ({ color: 'rgba(0, 0, 0, 0.15)', fontSize: 16, fontWeight: 'normal', fontFamily: 'sans-serif' }) },
    gap: { type: Array, default: () => [100, 100] },
    offset: Array,
    fullPage: Boolean
  },
  data() {
    return { watermarkUrl: '' };
  },
  computed: {
    containerStyle() {
      return this.fullPage ? { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', zIndex: this.zIndex } : {};
    },
    watermarkStyle() {
      return {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        backgroundRepeat: 'repeat',
        backgroundImage: `url(${this.watermarkUrl})`,
        backgroundPosition: this.offset ? `${this.offset[0]}px ${this.offset[1]}px` : '0 0',
        zIndex: this.zIndex
      };
    }
  },
  watch: {
    content() { this.createWatermark(); },
    image() { this.createWatermark(); },
    font: { deep: true, handler() { this.createWatermark(); } }
  },
  mounted() { this.createWatermark(); },
  methods: {
    createWatermark() {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const ratio = window.devicePixelRatio || 1;

      const canvasWidth = (this.width + this.gap[0]) * ratio;
      const canvasHeight = (this.height + this.gap[1]) * ratio;
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;

      ctx.translate(canvasWidth / 2, canvasHeight / 2);
      ctx.rotate((this.rotate * Math.PI) / 180);

      if (this.image) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.drawImage(img, -this.width / 2, -this.height / 2, this.width, this.height);
          this.watermarkUrl = canvas.toDataURL();
        };
        img.src = this.image;
      } else {
        const { color, fontSize, fontWeight, fontFamily } = this.font;
        ctx.font = `${fontWeight} ${fontSize * ratio}px ${fontFamily}`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const contents = Array.isArray(this.content) ? this.content : [this.content];
        const lineHeight = fontSize * ratio * 1.5;
        const startY = -((contents.length - 1) * lineHeight) / 2;

        contents.forEach((text, index) => {
          ctx.fillText(text, 0, startY + index * lineHeight);
        });

        this.watermarkUrl = canvas.toDataURL();
      }
    }
  },
  render(h) {
    return h('div', { class: 'w-watermark', style: { position: 'relative', ...this.containerStyle } }, [
      this.$slots.default,
      h('div', { class: 'w-watermark__layer', style: this.watermarkStyle })
    ]);
  }
};

WWatermark.install = function(Vue) { Vue.component(WWatermark.name, WWatermark); };
export default WWatermark;
