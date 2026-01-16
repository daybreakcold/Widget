/**
 * Splitter 分割面板组件
 */

const WSplitterPanel = {
  name: 'WSplitterPanel',
  props: {
    size: [String, Number],
    minSize: { type: [String, Number], default: 0 },
    maxSize: [String, Number]
  },
  render(h) {
    return h('div', { class: 'w-splitter-panel' }, this.$slots.default);
  }
};

const WSplitter = {
  name: 'WSplitter',
  props: {
    direction: { type: String, default: 'horizontal', validator: v => ['horizontal', 'vertical'].includes(v) },
    gutterSize: { type: Number, default: 10 }
  },
  data() {
    return { sizes: [], dragging: false, startPos: 0, startSizes: [] };
  },
  computed: {
    isHorizontal() { return this.direction === 'horizontal'; },
    classes() {
      return ['w-splitter', `w-splitter--${this.direction}`, { 'is-dragging': this.dragging }];
    }
  },
  mounted() {
    this.initSizes();
  },
  methods: {
    initSizes() {
      const panels = this.$slots.default.filter(vnode => vnode.componentOptions && vnode.componentOptions.tag === 'w-splitter-panel');
      const count = panels.length;
      this.sizes = panels.map((panel, i) => {
        const size = panel.componentOptions.propsData.size;
        if (size) return parseFloat(size);
        return 100 / count;
      });
    },
    handleMouseDown(e, index) {
      this.dragging = true;
      this.dragIndex = index;
      this.startPos = this.isHorizontal ? e.clientX : e.clientY;
      this.startSizes = [...this.sizes];
      document.addEventListener('mousemove', this.handleMouseMove);
      document.addEventListener('mouseup', this.handleMouseUp);
    },
    handleMouseMove(e) {
      if (!this.dragging) return;
      const currentPos = this.isHorizontal ? e.clientX : e.clientY;
      const delta = currentPos - this.startPos;
      const containerSize = this.isHorizontal ? this.$el.offsetWidth : this.$el.offsetHeight;
      const deltaPercent = (delta / containerSize) * 100;

      const newSizes = [...this.startSizes];
      newSizes[this.dragIndex] = Math.max(0, this.startSizes[this.dragIndex] + deltaPercent);
      newSizes[this.dragIndex + 1] = Math.max(0, this.startSizes[this.dragIndex + 1] - deltaPercent);
      this.sizes = newSizes;
      this.$emit('resize', this.sizes);
    },
    handleMouseUp() {
      this.dragging = false;
      document.removeEventListener('mousemove', this.handleMouseMove);
      document.removeEventListener('mouseup', this.handleMouseUp);
      this.$emit('resized', this.sizes);
    }
  },
  render(h) {
    const panels = this.$slots.default.filter(vnode => vnode.componentOptions);
    const children = [];

    panels.forEach((panel, index) => {
      const sizeStyle = this.isHorizontal
        ? { width: this.sizes[index] + '%' }
        : { height: this.sizes[index] + '%' };

      children.push(h('div', {
        class: 'w-splitter__panel',
        style: sizeStyle,
        key: 'panel-' + index
      }, [panel]));

      if (index < panels.length - 1) {
        children.push(h('div', {
          class: 'w-splitter__gutter',
          style: this.isHorizontal
            ? { width: this.gutterSize + 'px' }
            : { height: this.gutterSize + 'px' },
          on: { mousedown: e => this.handleMouseDown(e, index) },
          key: 'gutter-' + index
        }, [h('div', { class: 'w-splitter__gutter-handle' })]));
      }
    });

    return h('div', { class: this.classes }, children);
  }
};

WSplitter.install = function(Vue) {
  Vue.component(WSplitter.name, WSplitter);
  Vue.component(WSplitterPanel.name, WSplitterPanel);
};

export { WSplitter, WSplitterPanel };
export default WSplitter;
