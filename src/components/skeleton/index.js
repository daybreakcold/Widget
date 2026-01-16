/**
 * Skeleton 骨架屏组件
 */

const WSkeleton = {
  name: 'WSkeleton',
  props: {
    loading: { type: Boolean, default: true },
    active: Boolean,
    avatar: [Boolean, Object],
    title: { type: [Boolean, Object], default: true },
    paragraph: { type: [Boolean, Object], default: true },
    rows: { type: Number, default: 3 },
    animated: Boolean
  },
  computed: {
    avatarProps() {
      if (typeof this.avatar === 'object') return this.avatar;
      return this.avatar ? { size: 'default', shape: 'circle' } : null;
    },
    titleProps() {
      if (typeof this.title === 'object') return this.title;
      return this.title ? { width: '38%' } : null;
    },
    paragraphProps() {
      if (typeof this.paragraph === 'object') return this.paragraph;
      return this.paragraph ? { rows: this.rows } : null;
    }
  },
  render(h) {
    if (!this.loading) return h('div', this.$slots.default);

    const animClass = this.active || this.animated ? 'w-skeleton--animated' : '';
    const children = [];

    if (this.avatarProps) {
      const sizeClass = `w-skeleton__avatar--${this.avatarProps.size || 'default'}`;
      const shapeClass = `w-skeleton__avatar--${this.avatarProps.shape || 'circle'}`;
      children.push(h('div', { class: 'w-skeleton__header' }, [h('span', { class: ['w-skeleton__avatar', sizeClass, shapeClass] })]));
    }

    const content = [];
    if (this.titleProps) {
      content.push(h('h3', { class: 'w-skeleton__title', style: { width: this.titleProps.width || '38%' } }));
    }
    if (this.paragraphProps) {
      const rows = this.paragraphProps.rows || 3;
      const widths = this.paragraphProps.widths || [];
      const paragraphRows = [];
      for (let i = 0; i < rows; i++) {
        const width = widths[i] || (i === rows - 1 ? '61%' : '100%');
        paragraphRows.push(h('li', { style: { width }, key: i }));
      }
      content.push(h('ul', { class: 'w-skeleton__paragraph' }, paragraphRows));
    }
    children.push(h('div', { class: 'w-skeleton__content' }, content));

    return h('div', { class: ['w-skeleton', animClass] }, children);
  }
};

const WSkeletonItem = {
  name: 'WSkeletonItem',
  props: {
    variant: { type: String, default: 'text', validator: v => ['text', 'circle', 'rect', 'image', 'button', 'avatar', 'input'].includes(v) },
    width: String,
    height: String,
    animated: Boolean
  },
  render(h) {
    const style = {};
    if (this.width) style.width = this.width;
    if (this.height) style.height = this.height;
    return h('span', { class: ['w-skeleton__item', `w-skeleton__item--${this.variant}`, { 'is-animated': this.animated }], style });
  }
};

WSkeleton.install = function(Vue) {
  Vue.component(WSkeleton.name, WSkeleton);
  Vue.component(WSkeletonItem.name, WSkeletonItem);
};

export { WSkeleton, WSkeletonItem };
export default WSkeleton;
