/**
 * IndexList 索引列表组件
 */

const WIndexList = {
  name: 'WIndexList',
  props: {
    indexList: { type: Array, default: () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('') },
    sticky: { type: Boolean, default: true },
    stickyOffsetTop: { type: Number, default: 0 },
    highlightColor: { type: String, default: '#07c160' }
  },
  data() {
    return { activeIndex: '', scrolling: false };
  },
  methods: {
    scrollToIndex(index) {
      const target = this.$el.querySelector(`[data-index="${index}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        this.activeIndex = index;
        this.$emit('select', index);
      }
    },
    onScroll() {
      if (this.scrolling) return;
      const anchors = this.$el.querySelectorAll('[data-index]');
      const scrollTop = this.$el.scrollTop;

      for (let i = anchors.length - 1; i >= 0; i--) {
        if (anchors[i].offsetTop <= scrollTop + this.stickyOffsetTop + 5) {
          this.activeIndex = anchors[i].dataset.index;
          this.$emit('change', this.activeIndex);
          break;
        }
      }
    },
    onTouchStart(e) {
      this.scrolling = true;
      this.onTouchMove(e);
    },
    onTouchMove(e) {
      e.preventDefault();
      const touch = e.touches[0];
      const el = document.elementFromPoint(touch.clientX, touch.clientY);
      if (el && el.dataset.anchor) {
        this.scrollToIndex(el.dataset.anchor);
      }
    },
    onTouchEnd() {
      this.scrolling = false;
    }
  },
  mounted() {
    this.$el.addEventListener('scroll', this.onScroll);
  },
  beforeDestroy() {
    this.$el.removeEventListener('scroll', this.onScroll);
  },
  render(h) {
    const sidebar = h('div', {
      class: 'w-index-list__sidebar',
      on: { touchstart: this.onTouchStart, touchmove: this.onTouchMove, touchend: this.onTouchEnd }
    },
      this.indexList.map(index =>
        h('span', {
          class: ['w-index-list__index', { 'is-active': index === this.activeIndex }],
          style: index === this.activeIndex ? { color: this.highlightColor } : {},
          attrs: { 'data-anchor': index },
          key: index,
          on: { click: () => this.scrollToIndex(index) }
        }, index)
      )
    );

    return h('div', { class: 'w-index-list' }, [h('div', { class: 'w-index-list__content' }, this.$slots.default), sidebar]);
  }
};

const WIndexAnchor = {
  name: 'WIndexAnchor',
  props: { index: { type: [String, Number], required: true } },
  render(h) {
    return h('div', { class: 'w-index-anchor', attrs: { 'data-index': this.index } }, [
      h('div', { class: 'w-index-anchor__title' }, this.$slots.default || this.index)
    ]);
  }
};

WIndexList.install = function(Vue) {
  Vue.component(WIndexList.name, WIndexList);
  Vue.component(WIndexAnchor.name, WIndexAnchor);
};

export { WIndexList, WIndexAnchor };
export default WIndexList;
