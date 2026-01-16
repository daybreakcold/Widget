/**
 * Tag 标签组件
 */

const WTag = {
  name: 'WTag',

  props: {
    type: {
      type: String,
      default: 'default',
      validator: v => ['default', 'primary', 'success', 'warning', 'danger', 'info'].includes(v)
    },
    closable: Boolean,
    disableTransitions: Boolean,
    hit: Boolean,
    color: String,
    size: {
      type: String,
      default: 'default',
      validator: v => ['small', 'default', 'large'].includes(v)
    },
    effect: {
      type: String,
      default: 'light',
      validator: v => ['light', 'dark', 'plain'].includes(v)
    },
    round: Boolean
  },

  computed: {
    classes() {
      return [
        'w-tag',
        `w-tag--${this.type}`,
        `w-tag--${this.size}`,
        `w-tag--${this.effect}`,
        {
          'is-hit': this.hit,
          'is-round': this.round
        }
      ];
    },

    tagStyle() {
      if (this.color) {
        if (this.effect === 'dark') {
          return {
            backgroundColor: this.color,
            borderColor: this.color,
            color: '#fff'
          };
        }
        if (this.effect === 'plain') {
          return {
            borderColor: this.color,
            color: this.color
          };
        }
        // light effect
        return {
          backgroundColor: this.color + '20',
          borderColor: this.color + '40',
          color: this.color
        };
      }
      return {};
    }
  },

  methods: {
    handleClose(event) {
      event.stopPropagation();
      this.$emit('close', event);
    },

    handleClick(event) {
      this.$emit('click', event);
    }
  },

  render(h) {
    const content = [
      h('span', { class: 'w-tag__content' }, this.$slots.default)
    ];

    if (this.closable) {
      content.push(h('span', {
        class: 'w-tag__close',
        on: { click: this.handleClose }
      }, '×'));
    }

    const tag = h('span', {
      class: this.classes,
      style: this.tagStyle,
      on: { click: this.handleClick }
    }, content);

    return this.disableTransitions ? tag : h('transition', {
      props: { name: 'w-tag-fade' }
    }, [tag]);
  }
};

WTag.install = function(Vue) {
  Vue.component(WTag.name, WTag);
};

export default WTag;
