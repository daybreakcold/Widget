/**
 * Waterfall 瀑布流布局组件
 */

const WWaterfall = {
  name: 'WWaterfall',
  props: {
    column: { type: Number, default: 2 },
    gap: { type: Number, default: 10 },
    data: { type: Array, default: () => [] }
  },
  data() {
    return { columnHeights: [], containerWidth: 0 };
  },
  computed: {
    columnWidth() {
      return (this.containerWidth - (this.column - 1) * this.gap) / this.column;
    }
  },
  watch: {
    data() { this.$nextTick(this.layout); },
    column() { this.$nextTick(this.layout); }
  },
  mounted() {
    this.containerWidth = this.$el.offsetWidth;
    this.layout();
    window.addEventListener('resize', this.handleResize);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize);
  },
  methods: {
    handleResize() {
      this.containerWidth = this.$el.offsetWidth;
      this.layout();
    },
    layout() {
      this.columnHeights = new Array(this.column).fill(0);
      const items = this.$el.querySelectorAll('.w-waterfall__item');
      items.forEach((item, index) => {
        const minHeight = Math.min(...this.columnHeights);
        const columnIndex = this.columnHeights.indexOf(minHeight);
        const left = columnIndex * (this.columnWidth + this.gap);
        const top = minHeight;

        item.style.position = 'absolute';
        item.style.width = this.columnWidth + 'px';
        item.style.left = left + 'px';
        item.style.top = top + 'px';

        this.columnHeights[columnIndex] += item.offsetHeight + this.gap;
      });

      this.$el.style.height = Math.max(...this.columnHeights) + 'px';
    },
    refresh() { this.$nextTick(this.layout); }
  },
  render(h) {
    let items;
    if (this.$scopedSlots.default && this.data.length) {
      items = this.data.map((item, index) =>
        h('div', { class: 'w-waterfall__item', key: index }, [this.$scopedSlots.default({ item, index })])
      );
    } else if (this.$slots.default) {
      items = this.$slots.default.map((vnode, index) =>
        h('div', { class: 'w-waterfall__item', key: index }, [vnode])
      );
    }
    return h('div', { class: 'w-waterfall', style: { position: 'relative' } }, items);
  }
};

WWaterfall.install = function(Vue) { Vue.component(WWaterfall.name, WWaterfall); };
export default WWaterfall;
