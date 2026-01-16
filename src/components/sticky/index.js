/**
 * Sticky 粘性布局组件
 */

const WSticky = {
  name: 'WSticky',
  props: {
    zIndex: { type: Number, default: 99 },
    offsetTop: { type: Number, default: 0 },
    offsetBottom: Number,
    container: null
  },
  data() {
    return { fixed: false, height: 0, width: 0, transform: 0 };
  },
  computed: {
    style() {
      if (!this.fixed) return {};
      const style = { zIndex: this.zIndex, width: this.width + 'px', height: this.height + 'px' };
      if (this.offsetBottom !== undefined) {
        style.bottom = this.offsetBottom + 'px';
      } else {
        style.top = this.offsetTop + 'px';
      }
      if (this.transform) style.transform = `translateY(${this.transform}px)`;
      return style;
    },
    containerStyle() {
      if (!this.fixed) return {};
      return { height: this.height + 'px' };
    }
  },
  mounted() {
    this.scroller = this.getScroller();
    this.scroller.addEventListener('scroll', this.onScroll);
    this.onScroll();
  },
  beforeDestroy() {
    this.scroller.removeEventListener('scroll', this.onScroll);
  },
  methods: {
    getScroller() {
      let el = this.$el;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = window.getComputedStyle(el);
        if (/(auto|scroll)/.test(style.overflowY)) return el;
        el = el.parentNode;
      }
      return window;
    },
    onScroll() {
      const rect = this.$el.getBoundingClientRect();
      this.height = this.$refs.content.offsetHeight;
      this.width = this.$refs.content.offsetWidth;

      if (this.offsetBottom !== undefined) {
        const windowHeight = window.innerHeight;
        this.fixed = windowHeight - rect.bottom < this.offsetBottom;
      } else {
        this.fixed = rect.top < this.offsetTop;
      }

      if (this.container) {
        const containerRect = this.container.getBoundingClientRect();
        if (this.offsetBottom !== undefined) {
          const diff = containerRect.top - (window.innerHeight - this.offsetBottom - this.height);
          this.transform = diff > 0 ? diff : 0;
        } else {
          const diff = containerRect.bottom - this.offsetTop - this.height;
          this.transform = diff < 0 ? diff : 0;
        }
      }

      this.$emit('scroll', { scrollTop: this.scroller === window ? window.scrollY : this.scroller.scrollTop, isFixed: this.fixed });
      this.$emit('change', this.fixed);
    }
  },
  render(h) {
    return h('div', { class: 'w-sticky', style: this.containerStyle }, [
      h('div', { ref: 'content', class: ['w-sticky__content', { 'is-fixed': this.fixed }], style: this.style }, this.$slots.default)
    ]);
  }
};

WSticky.install = function(Vue) { Vue.component(WSticky.name, WSticky); };
export default WSticky;
