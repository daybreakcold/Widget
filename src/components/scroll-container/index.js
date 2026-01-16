/**
 * ScrollContainer 滚动容器组件
 */

const WScrollContainer = {
  name: 'WScrollContainer',
  props: {
    height: [String, Number],
    maxHeight: [String, Number],
    native: Boolean,
    wrapStyle: [String, Object, Array],
    wrapClass: [String, Array],
    viewStyle: [String, Object, Array],
    viewClass: [String, Array],
    noresize: Boolean,
    tag: { type: String, default: 'div' }
  },
  data() {
    return {
      sizeHeight: '0',
      sizeWidth: '0',
      moveX: 0,
      moveY: 0
    };
  },
  computed: {
    wrapStyleComputed() {
      const style = {};
      if (this.height) style.height = typeof this.height === 'number' ? this.height + 'px' : this.height;
      if (this.maxHeight) style.maxHeight = typeof this.maxHeight === 'number' ? this.maxHeight + 'px' : this.maxHeight;
      return [style, this.wrapStyle];
    }
  },
  mounted() {
    if (!this.native && !this.noresize) {
      this.$nextTick(this.update);
      window.addEventListener('resize', this.update);
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.update);
  },
  methods: {
    handleScroll() {
      const wrap = this.$refs.wrap;
      if (!wrap) return;

      this.moveY = (wrap.scrollTop * 100) / wrap.clientHeight;
      this.moveX = (wrap.scrollLeft * 100) / wrap.clientWidth;
      this.$emit('scroll', { scrollTop: wrap.scrollTop, scrollLeft: wrap.scrollLeft });
    },
    update() {
      const wrap = this.$refs.wrap;
      if (!wrap) return;

      const heightPercent = (wrap.clientHeight * 100) / wrap.scrollHeight;
      const widthPercent = (wrap.clientWidth * 100) / wrap.scrollWidth;

      this.sizeHeight = heightPercent < 100 ? heightPercent + '%' : '';
      this.sizeWidth = widthPercent < 100 ? widthPercent + '%' : '';
    },
    scrollTo(options) {
      const wrap = this.$refs.wrap;
      if (wrap) wrap.scrollTo(options);
    },
    scrollToTop() {
      this.scrollTo({ top: 0, behavior: 'smooth' });
    },
    scrollToBottom() {
      const wrap = this.$refs.wrap;
      if (wrap) this.scrollTo({ top: wrap.scrollHeight, behavior: 'smooth' });
    },
    setScrollTop(value) {
      const wrap = this.$refs.wrap;
      if (wrap) wrap.scrollTop = value;
    },
    setScrollLeft(value) {
      const wrap = this.$refs.wrap;
      if (wrap) wrap.scrollLeft = value;
    }
  },
  render(h) {
    const wrap = h('div', {
      ref: 'wrap',
      class: ['w-scroll-container__wrap', this.native ? '' : 'w-scroll-container__wrap--hidden', this.wrapClass],
      style: this.wrapStyleComputed,
      on: { scroll: this.handleScroll }
    }, [
      h(this.tag, { ref: 'resize', class: ['w-scroll-container__view', this.viewClass], style: this.viewStyle }, this.$slots.default)
    ]);

    const barY = !this.native && this.sizeHeight ? h('div', { class: 'w-scroll-container__bar is-vertical' }, [
      h('div', { class: 'w-scroll-container__thumb', style: { height: this.sizeHeight, transform: `translateY(${this.moveY}%)` } })
    ]) : null;

    const barX = !this.native && this.sizeWidth ? h('div', { class: 'w-scroll-container__bar is-horizontal' }, [
      h('div', { class: 'w-scroll-container__thumb', style: { width: this.sizeWidth, transform: `translateX(${this.moveX}%)` } })
    ]) : null;

    return h('div', { class: 'w-scroll-container' }, [wrap, barY, barX]);
  }
};

WScrollContainer.install = function(Vue) { Vue.component(WScrollContainer.name, WScrollContainer); };
export default WScrollContainer;
