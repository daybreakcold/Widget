/**
 * Grid 宫格组件
 */

const WGridItem = {
  name: 'WGridItem',
  inject: ['wGrid'],
  props: {
    text: String,
    icon: String,
    dot: Boolean,
    badge: [String, Number],
    url: String,
    to: [String, Object]
  },
  computed: {
    style() {
      const column = this.wGrid ? this.wGrid.columnNum : 4;
      const gutter = this.wGrid ? this.wGrid.gutter : 0;
      return {
        flexBasis: `${100 / column}%`,
        padding: gutter ? `${gutter / 2}px` : ''
      };
    }
  },
  methods: {
    handleClick() {
      if (this.url) window.location.href = this.url;
      else if (this.to && this.$router) this.$router.push(this.to);
      this.$emit('click');
    }
  },
  render(h) {
    const badge = (this.badge || this.dot) ? h('span', {
      class: ['w-grid-item__badge', { 'is-dot': this.dot }]
    }, this.dot ? '' : this.badge) : null;

    const icon = this.icon || this.$slots.icon
      ? h('div', { class: 'w-grid-item__icon' }, [this.$slots.icon || h('i', { class: this.icon }), badge])
      : null;

    const text = this.text || this.$slots.text
      ? h('div', { class: 'w-grid-item__text' }, this.$slots.text || this.text)
      : null;

    return h('div', {
      class: 'w-grid-item',
      style: this.style,
      on: { click: this.handleClick }
    }, [
      h('div', { class: 'w-grid-item__content' }, [icon, text, this.$slots.default])
    ]);
  }
};

const WGrid = {
  name: 'WGrid',
  provide() { return { wGrid: this }; },
  props: {
    columnNum: { type: Number, default: 4 },
    gutter: { type: Number, default: 0 },
    border: { type: Boolean, default: true },
    center: { type: Boolean, default: true },
    square: Boolean,
    clickable: Boolean,
    direction: { type: String, default: 'vertical' }
  },
  computed: {
    classes() {
      return [
        'w-grid',
        { 'w-grid--border': this.border, 'w-grid--center': this.center, 'w-grid--square': this.square,
          'w-grid--clickable': this.clickable, 'w-grid--horizontal': this.direction === 'horizontal' }
      ];
    },
    style() {
      return this.gutter ? { padding: `${this.gutter / 2}px` } : {};
    }
  },
  render(h) {
    return h('div', { class: this.classes, style: this.style }, this.$slots.default);
  }
};

WGrid.install = function(Vue) {
  Vue.component(WGrid.name, WGrid);
  Vue.component(WGridItem.name, WGridItem);
};

export { WGrid, WGridItem };
export default WGrid;
