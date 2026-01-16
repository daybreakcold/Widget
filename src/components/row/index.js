/**
 * Row/Col 栅格布局组件
 */

const WRow = {
  name: 'WRow',
  provide() { return { wRow: this }; },
  props: {
    gutter: { type: Number, default: 0 },
    type: String,
    justify: { type: String, default: 'start', validator: v => ['start', 'end', 'center', 'space-around', 'space-between'].includes(v) },
    align: { type: String, default: 'top', validator: v => ['top', 'middle', 'bottom'].includes(v) },
    tag: { type: String, default: 'div' }
  },
  computed: {
    style() {
      const style = {};
      if (this.gutter) {
        style.marginLeft = `-${this.gutter / 2}px`;
        style.marginRight = style.marginLeft;
      }
      return style;
    },
    classes() {
      return [
        'w-row',
        this.type === 'flex' ? 'w-row--flex' : '',
        this.type === 'flex' ? `is-justify-${this.justify}` : '',
        this.type === 'flex' ? `is-align-${this.align}` : ''
      ];
    }
  },
  render(h) {
    return h(this.tag, { class: this.classes, style: this.style }, this.$slots.default);
  }
};

const WCol = {
  name: 'WCol',
  inject: { wRow: { default: null } },
  props: {
    span: { type: Number, default: 24 },
    offset: { type: Number, default: 0 },
    push: { type: Number, default: 0 },
    pull: { type: Number, default: 0 },
    xs: [Number, Object],
    sm: [Number, Object],
    md: [Number, Object],
    lg: [Number, Object],
    xl: [Number, Object],
    tag: { type: String, default: 'div' }
  },
  computed: {
    gutter() {
      return this.wRow ? this.wRow.gutter : 0;
    },
    style() {
      const style = {};
      if (this.gutter) {
        style.paddingLeft = `${this.gutter / 2}px`;
        style.paddingRight = style.paddingLeft;
      }
      return style;
    },
    classes() {
      const classList = ['w-col'];

      ['span', 'offset', 'push', 'pull'].forEach(prop => {
        if (this[prop] || this[prop] === 0) {
          classList.push(prop === 'span' ? `w-col-${this[prop]}` : `w-col-${prop}-${this[prop]}`);
        }
      });

      ['xs', 'sm', 'md', 'lg', 'xl'].forEach(size => {
        if (typeof this[size] === 'number') {
          classList.push(`w-col-${size}-${this[size]}`);
        } else if (typeof this[size] === 'object') {
          const props = this[size];
          Object.keys(props).forEach(prop => {
            classList.push(prop === 'span' ? `w-col-${size}-${props[prop]}` : `w-col-${size}-${prop}-${props[prop]}`);
          });
        }
      });

      return classList;
    }
  },
  render(h) {
    return h(this.tag, { class: this.classes, style: this.style }, this.$slots.default);
  }
};

WRow.install = function(Vue) {
  Vue.component(WRow.name, WRow);
  Vue.component(WCol.name, WCol);
};

export { WRow, WCol };
export default WRow;
