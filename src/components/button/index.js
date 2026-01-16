/**
 * Button 按钮组件
 */

const WButton = {
  name: 'WButton',

  props: {
    type: {
      type: String,
      default: 'default',
      validator: v => ['default', 'primary', 'success', 'warning', 'danger', 'info', 'text', 'link'].includes(v)
    },
    size: {
      type: String,
      default: 'default',
      validator: v => ['small', 'default', 'large'].includes(v)
    },
    icon: String,
    iconRight: String,
    loading: Boolean,
    disabled: Boolean,
    block: Boolean,
    round: Boolean,
    circle: Boolean,
    plain: Boolean,
    ghost: Boolean,
    nativeType: {
      type: String,
      default: 'button'
    }
  },

  computed: {
    classes() {
      return [
        'w-button',
        `w-button--${this.type}`,
        `w-button--${this.size}`,
        {
          'is-loading': this.loading,
          'is-disabled': this.disabled,
          'is-block': this.block,
          'is-round': this.round,
          'is-circle': this.circle,
          'is-plain': this.plain,
          'is-ghost': this.ghost
        }
      ];
    }
  },

  methods: {
    handleClick(event) {
      if (this.loading || this.disabled) {
        event.preventDefault();
        return;
      }
      this.$emit('click', event);
    }
  },

  render(h) {
    const children = [];

    // Loading 图标
    if (this.loading) {
      children.push(h('span', { class: 'w-button__loading' }, [
        h('svg', {
          class: 'w-button__loading-icon',
          attrs: { viewBox: '0 0 1024 1024' }
        }, [
          h('path', {
            attrs: {
              d: 'M512 64a448 448 0 1 0 448 448A448.5 448.5 0 0 0 512 64zm0 832a384 384 0 1 1 384-384 384.4 384.4 0 0 1-384 384z',
              fill: 'currentColor',
              opacity: '0.3'
            }
          }),
          h('path', {
            attrs: {
              d: 'M512 128A384 384 0 0 0 128 512h64a320 320 0 0 1 320-320z',
              fill: 'currentColor'
            }
          })
        ])
      ]));
    }

    // 左侧图标
    if (this.icon && !this.loading) {
      children.push(h('i', { class: ['w-button__icon', this.icon] }));
    }

    // 按钮内容
    if (this.$slots.default) {
      children.push(h('span', { class: 'w-button__content' }, this.$slots.default));
    }

    // 右侧图标
    if (this.iconRight) {
      children.push(h('i', { class: ['w-button__icon', 'w-button__icon--right', this.iconRight] }));
    }

    return h('button', {
      class: this.classes,
      attrs: {
        type: this.nativeType,
        disabled: this.disabled || this.loading
      },
      on: {
        click: this.handleClick
      }
    }, children);
  }
};

WButton.install = function(Vue) {
  Vue.component(WButton.name, WButton);
};

export default WButton;
