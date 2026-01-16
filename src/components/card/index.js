/**
 * Card 卡片组件
 */

const WCard = {
  name: 'WCard',

  props: {
    header: String,
    bodyStyle: Object,
    shadow: {
      type: String,
      default: 'always',
      validator: v => ['always', 'hover', 'never'].includes(v)
    },
    bordered: {
      type: Boolean,
      default: true
    },
    loading: Boolean
  },

  computed: {
    classes() {
      return [
        'w-card',
        `w-card--${this.shadow}`,
        {
          'is-bordered': this.bordered
        }
      ];
    }
  },

  render(h) {
    // 头部
    const header = (this.$slots.header || this.header) ? h('div', {
      class: 'w-card__header'
    }, [
      h('div', { class: 'w-card__title' }, this.$slots.header || this.header),
      this.$slots.extra ? h('div', { class: 'w-card__extra' }, this.$slots.extra) : null
    ]) : null;

    // Loading 骨架屏
    const skeleton = this.loading ? h('div', { class: 'w-card__skeleton' }, [
      h('div', { class: 'w-card__skeleton-line w-card__skeleton-line--title' }),
      h('div', { class: 'w-card__skeleton-line' }),
      h('div', { class: 'w-card__skeleton-line' }),
      h('div', { class: 'w-card__skeleton-line w-card__skeleton-line--short' })
    ]) : null;

    // 内容
    const body = h('div', {
      class: 'w-card__body',
      style: this.bodyStyle
    }, this.loading ? [skeleton] : this.$slots.default);

    // 底部
    const footer = this.$slots.footer ? h('div', {
      class: 'w-card__footer'
    }, this.$slots.footer) : null;

    return h('div', { class: this.classes }, [
      this.$slots.cover ? h('div', { class: 'w-card__cover' }, this.$slots.cover) : null,
      header,
      body,
      footer
    ]);
  }
};

WCard.install = function(Vue) {
  Vue.component(WCard.name, WCard);
};

export default WCard;
