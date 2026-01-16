/**
 * List 列表组件
 */

const WListItem = {
  name: 'WListItem',
  props: {
    extra: String
  },
  render(h) {
    const meta = (this.$slots.avatar || this.$slots.title || this.$slots.description) ? h('div', { class: 'w-list-item__meta' }, [
      this.$slots.avatar ? h('div', { class: 'w-list-item__avatar' }, this.$slots.avatar) : null,
      h('div', { class: 'w-list-item__content' }, [
        this.$slots.title ? h('div', { class: 'w-list-item__title' }, this.$slots.title) : null,
        this.$slots.description ? h('div', { class: 'w-list-item__description' }, this.$slots.description) : null
      ])
    ]) : null;

    const extra = (this.extra || this.$slots.extra) ? h('div', { class: 'w-list-item__extra' }, this.$slots.extra || this.extra) : null;
    const actions = this.$slots.actions ? h('div', { class: 'w-list-item__actions' }, this.$slots.actions) : null;

    return h('div', { class: 'w-list-item' }, [meta, this.$slots.default, extra, actions]);
  }
};

const WList = {
  name: 'WList',
  props: {
    dataSource: Array,
    bordered: Boolean,
    split: { type: Boolean, default: true },
    loading: Boolean,
    size: { type: String, default: 'default', validator: v => ['large', 'default', 'small'].includes(v) },
    header: String,
    footer: String,
    itemLayout: { type: String, default: 'horizontal', validator: v => ['horizontal', 'vertical'].includes(v) }
  },
  computed: {
    classes() {
      return ['w-list', `w-list--${this.size}`, `w-list--${this.itemLayout}`, {
        'w-list--bordered': this.bordered, 'w-list--split': this.split, 'w-list--loading': this.loading
      }];
    }
  },
  render(h) {
    const header = (this.header || this.$slots.header) ? h('div', { class: 'w-list__header' }, this.$slots.header || this.header) : null;
    const footer = (this.footer || this.$slots.footer) ? h('div', { class: 'w-list__footer' }, this.$slots.footer || this.footer) : null;

    let items;
    if (this.dataSource && this.$scopedSlots.renderItem) {
      items = this.dataSource.map((item, index) => this.$scopedSlots.renderItem({ item, index }));
    } else {
      items = this.$slots.default;
    }

    const loadingEl = this.loading ? h('div', { class: 'w-list__loading' }, [h('div', { class: 'w-list__spin' })]) : null;

    return h('div', { class: this.classes }, [header, loadingEl, h('div', { class: 'w-list__items' }, items), footer]);
  }
};

WList.install = function(Vue) {
  Vue.component(WList.name, WList);
  Vue.component(WListItem.name, WListItem);
};

export { WList, WListItem };
export default WList;
