/**
 * Space 间距组件
 */

const WSpace = {
  name: 'WSpace',
  props: {
    direction: { type: String, default: 'horizontal', validator: v => ['horizontal', 'vertical'].includes(v) },
    size: { type: [String, Number, Array], default: 'small' },
    align: { type: String, validator: v => ['start', 'end', 'center', 'baseline'].includes(v) },
    wrap: Boolean,
    fill: Boolean,
    fillRatio: { type: Number, default: 100 }
  },
  computed: {
    sizeValue() {
      const sizes = { small: 8, medium: 16, large: 24 };
      if (typeof this.size === 'string') return sizes[this.size] || 8;
      if (typeof this.size === 'number') return this.size;
      return this.size;
    },
    style() {
      const style = {
        display: 'flex',
        flexDirection: this.direction === 'vertical' ? 'column' : 'row',
        flexWrap: this.wrap ? 'wrap' : 'nowrap'
      };
      if (this.align) {
        style.alignItems = this.align === 'start' ? 'flex-start' : this.align === 'end' ? 'flex-end' : this.align;
      }
      if (Array.isArray(this.sizeValue)) {
        style.columnGap = this.sizeValue[0] + 'px';
        style.rowGap = this.sizeValue[1] + 'px';
      } else {
        style.gap = this.sizeValue + 'px';
      }
      return style;
    },
    itemStyle() {
      if (!this.fill) return {};
      return { flexGrow: 1, minWidth: `${this.fillRatio}%` };
    }
  },
  render(h) {
    const children = (this.$slots.default || []).filter(vnode => vnode.tag || vnode.text);
    const items = children.map((child, index) =>
      h('div', { class: 'w-space__item', style: this.itemStyle, key: index }, [child])
    );
    return h('div', { class: 'w-space', style: this.style }, items);
  }
};

WSpace.install = function(Vue) { Vue.component(WSpace.name, WSpace); };
export default WSpace;
