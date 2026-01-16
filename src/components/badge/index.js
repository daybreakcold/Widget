/**
 * Badge 徽章组件
 */

const WBadge = {
  name: 'WBadge',

  props: {
    value: [String, Number],
    max: {
      type: Number,
      default: 99
    },
    isDot: Boolean,
    hidden: Boolean,
    type: {
      type: String,
      default: 'danger',
      validator: v => ['primary', 'success', 'warning', 'danger', 'info'].includes(v)
    },
    showZero: Boolean,
    offset: Array,
    color: String
  },

  computed: {
    content() {
      if (this.isDot) return '';

      const value = Number(this.value);
      if (isNaN(value)) return this.value;

      return value > this.max ? `${this.max}+` : value;
    },

    isHidden() {
      if (this.hidden) return true;
      if (this.isDot) return false;

      const value = Number(this.value);
      return !this.showZero && (!value || value <= 0);
    },

    badgeStyle() {
      const style = {};
      if (this.color) {
        style.backgroundColor = this.color;
      }
      if (this.offset && this.offset.length === 2) {
        style.marginTop = `${this.offset[0]}px`;
        style.marginRight = `${-this.offset[1]}px`;
      }
      return style;
    }
  },

  render(h) {
    const badge = !this.isHidden ? h('sup', {
      class: [
        'w-badge__content',
        `w-badge__content--${this.type}`,
        {
          'is-dot': this.isDot,
          'is-fixed': this.$slots.default
        }
      ],
      style: this.badgeStyle
    }, this.content) : null;

    return h('div', { class: 'w-badge' }, [
      this.$slots.default,
      badge
    ]);
  }
};

WBadge.install = function(Vue) {
  Vue.component(WBadge.name, WBadge);
};

export default WBadge;
