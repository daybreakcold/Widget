/**
 * Affix 固钉组件
 */

const WAffix = {
  name: 'WAffix',
  props: {
    offsetTop: { type: Number, default: 0 },
    offsetBottom: Number,
    target: Function,
    zIndex: { type: Number, default: 100 }
  },
  data() {
    return {
      affixed: false,
      placeholderStyle: {},
      affixStyle: {}
    };
  },
  computed: {
    targetElement() {
      return this.target ? this.target() : window;
    }
  },
  mounted() {
    this.measure();
    this.targetElement.addEventListener('scroll', this.handleScroll);
    window.addEventListener('resize', this.handleScroll);
  },
  beforeDestroy() {
    this.targetElement.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleScroll);
  },
  methods: {
    measure() {
      const el = this.$el;
      this.originalRect = el.getBoundingClientRect();
      this.width = el.offsetWidth;
      this.height = el.offsetHeight;
    },
    handleScroll() {
      const scrollTop = this.targetElement === window
        ? document.documentElement.scrollTop || document.body.scrollTop
        : this.targetElement.scrollTop;

      const rect = this.$el.getBoundingClientRect();
      const targetRect = this.targetElement === window
        ? { top: 0, bottom: window.innerHeight }
        : this.targetElement.getBoundingClientRect();

      if (this.offsetBottom !== undefined) {
        // Bottom affix
        const bottom = targetRect.bottom - rect.bottom;
        if (bottom < this.offsetBottom && !this.affixed) {
          this.affixed = true;
          this.placeholderStyle = { width: this.width + 'px', height: this.height + 'px' };
          this.affixStyle = {
            position: 'fixed',
            bottom: this.offsetBottom + 'px',
            width: this.width + 'px',
            zIndex: this.zIndex
          };
          this.$emit('change', true);
        } else if (bottom >= this.offsetBottom && this.affixed) {
          this.reset();
        }
      } else {
        // Top affix
        const top = rect.top - targetRect.top;
        if (top < this.offsetTop && !this.affixed) {
          this.affixed = true;
          this.placeholderStyle = { width: this.width + 'px', height: this.height + 'px' };
          this.affixStyle = {
            position: 'fixed',
            top: this.offsetTop + 'px',
            width: this.width + 'px',
            zIndex: this.zIndex
          };
          this.$emit('change', true);
        } else if (scrollTop <= this.originalRect.top - this.offsetTop && this.affixed) {
          this.reset();
        }
      }
    },
    reset() {
      this.affixed = false;
      this.placeholderStyle = {};
      this.affixStyle = {};
      this.$emit('change', false);
    }
  },
  render(h) {
    return h('div', { class: 'w-affix' }, [
      this.affixed ? h('div', { class: 'w-affix__placeholder', style: this.placeholderStyle }) : null,
      h('div', { class: ['w-affix__content', { 'is-affixed': this.affixed }], style: this.affixStyle }, this.$slots.default)
    ]);
  }
};

WAffix.install = function(Vue) { Vue.component(WAffix.name, WAffix); };
export default WAffix;
