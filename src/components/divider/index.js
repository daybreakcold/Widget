/**
 * Divider 分割线组件
 */

const WDivider = {
  name: 'WDivider',
  props: {
    direction: { type: String, default: 'horizontal', validator: v => ['horizontal', 'vertical'].includes(v) },
    contentPosition: { type: String, default: 'center', validator: v => ['left', 'center', 'right'].includes(v) },
    borderStyle: { type: String, default: 'solid' }
  },
  computed: {
    hasContent() {
      return this.$slots.default && this.$slots.default.length > 0;
    },
    classes() {
      return [
        'w-divider',
        `w-divider--${this.direction}`,
        this.hasContent ? `w-divider--${this.contentPosition}` : ''
      ];
    },
    lineStyle() {
      return { borderStyle: this.borderStyle };
    }
  },
  render(h) {
    if (this.direction === 'vertical') {
      return h('span', { class: this.classes, style: this.lineStyle });
    }

    if (!this.hasContent) {
      return h('div', { class: this.classes, style: this.lineStyle });
    }

    return h('div', { class: this.classes }, [
      h('span', { class: 'w-divider__text' }, this.$slots.default)
    ]);
  }
};

WDivider.install = function(Vue) { Vue.component(WDivider.name, WDivider); };
export default WDivider;
