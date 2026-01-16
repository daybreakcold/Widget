/**
 * Backtop 回到顶部组件
 */

const WBacktop = {
  name: 'WBacktop',
  props: {
    visibilityHeight: { type: Number, default: 200 },
    target: String,
    right: { type: Number, default: 40 },
    bottom: { type: Number, default: 40 }
  },
  data() {
    return { visible: false, el: null };
  },
  computed: {
    style() {
      return {
        right: this.right + 'px',
        bottom: this.bottom + 'px'
      };
    }
  },
  mounted() {
    this.el = this.target ? document.querySelector(this.target) : window;
    this.el.addEventListener('scroll', this.handleScroll);
    this.handleScroll();
  },
  beforeDestroy() {
    this.el.removeEventListener('scroll', this.handleScroll);
  },
  methods: {
    handleScroll() {
      const scrollTop = this.el === window
        ? document.documentElement.scrollTop || document.body.scrollTop
        : this.el.scrollTop;
      this.visible = scrollTop >= this.visibilityHeight;
    },
    scrollToTop() {
      const startTime = Date.now();
      const startTop = this.el === window
        ? document.documentElement.scrollTop || document.body.scrollTop
        : this.el.scrollTop;
      const duration = 500;

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentTop = startTop * (1 - easeProgress);

        if (this.el === window) {
          document.documentElement.scrollTop = currentTop;
          document.body.scrollTop = currentTop;
        } else {
          this.el.scrollTop = currentTop;
        }

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          this.$emit('click');
        }
      };

      requestAnimationFrame(animate);
    }
  },
  render(h) {
    if (!this.visible) return null;
    return h('div', {
      class: 'w-backtop',
      style: this.style,
      on: { click: this.scrollToTop }
    }, this.$slots.default || [h('span', { class: 'w-backtop__icon' }, '↑')]);
  }
};

WBacktop.install = function(Vue) { Vue.component(WBacktop.name, WBacktop); };
export default WBacktop;
