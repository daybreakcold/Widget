/**
 * Drawer 抽屉组件
 */

const WDrawer = {
  name: 'WDrawer',

  props: {
    visible: {
      type: Boolean,
      default: false
    },
    title: String,
    direction: {
      type: String,
      default: 'right',
      validator: v => ['left', 'right', 'top', 'bottom'].includes(v)
    },
    size: {
      type: [Number, String],
      default: '30%'
    },
    modal: {
      type: Boolean,
      default: true
    },
    modalAppendToBody: {
      type: Boolean,
      default: true
    },
    appendToBody: Boolean,
    lockScroll: {
      type: Boolean,
      default: true
    },
    closeOnClickModal: {
      type: Boolean,
      default: true
    },
    closeOnPressEscape: {
      type: Boolean,
      default: true
    },
    showClose: {
      type: Boolean,
      default: true
    },
    beforeClose: Function,
    withHeader: {
      type: Boolean,
      default: true
    },
    wrapperClosable: {
      type: Boolean,
      default: true
    },
    destroyOnClose: Boolean,
    customClass: String
  },

  data() {
    return {
      closed: false,
      rendered: false
    };
  },

  computed: {
    isHorizontal() {
      return this.direction === 'left' || this.direction === 'right';
    },

    drawerStyle() {
      const size = typeof this.size === 'number' ? `${this.size}px` : this.size;
      return this.isHorizontal ? { width: size } : { height: size };
    }
  },

  watch: {
    visible(val) {
      if (val) {
        this.closed = false;
        this.rendered = true;
        this.$emit('open');
        if (this.lockScroll) {
          document.body.style.overflow = 'hidden';
        }
        if (this.appendToBody) {
          document.body.appendChild(this.$el);
        }
      } else {
        if (this.lockScroll) {
          document.body.style.overflow = '';
        }
        if (!this.closed) {
          this.$emit('close');
        }
      }
    }
  },

  mounted() {
    if (this.visible) {
      this.rendered = true;
      if (this.appendToBody) {
        document.body.appendChild(this.$el);
      }
    }
  },

  destroyed() {
    if (this.appendToBody && this.$el && this.$el.parentNode) {
      this.$el.parentNode.removeChild(this.$el);
    }
  },

  methods: {
    handleWrapperClick() {
      if (this.wrapperClosable && this.closeOnClickModal) {
        this.handleClose();
      }
    },

    handleClose() {
      if (typeof this.beforeClose === 'function') {
        this.beforeClose(this.hide);
      } else {
        this.hide();
      }
    },

    hide(cancel) {
      if (cancel !== false) {
        this.$emit('update:visible', false);
        this.$emit('close');
        this.closed = true;
      }
    },

    handleKeydown(e) {
      if (this.closeOnPressEscape && e.keyCode === 27) {
        this.handleClose();
      }
    },

    afterEnter() {
      this.$emit('opened');
    },

    afterLeave() {
      this.$emit('closed');
    }
  },

  render(h) {
    const header = this.withHeader ? h('header', { class: 'w-drawer__header' }, [
      this.$slots.title || h('span', { class: 'w-drawer__title' }, this.title),
      this.showClose ? h('button', {
        class: 'w-drawer__close-btn',
        attrs: { type: 'button', 'aria-label': 'Close' },
        on: { click: this.handleClose }
      }, '×') : null
    ]) : null;

    const body = h('section', { class: 'w-drawer__body' }, this.$slots.default);

    const footer = this.$slots.footer ? h('footer', { class: 'w-drawer__footer' }, this.$slots.footer) : null;

    const drawer = h('div', {
      class: [
        'w-drawer',
        `w-drawer--${this.direction}`,
        this.customClass
      ],
      style: this.drawerStyle,
      ref: 'drawer'
    }, [header, body, footer]);

    return h('transition', { props: { name: `w-drawer-${this.direction}` } }, [
      h('div', {
        class: 'w-drawer__wrapper',
        directives: [{ name: 'show', value: this.visible }],
        on: { keydown: this.handleKeydown },
        attrs: { tabindex: '-1' }
      }, [
        this.modal ? h('div', {
          class: 'w-drawer__overlay',
          on: { click: this.handleWrapperClick }
        }) : null,
        h('transition', {
          props: { name: `w-drawer-${this.direction}` },
          on: { 'after-enter': this.afterEnter, 'after-leave': this.afterLeave }
        }, [this.destroyOnClose && this.closed ? null : (this.rendered ? drawer : null)])
      ])
    ]);
  }
};

WDrawer.install = function(Vue) {
  Vue.component(WDrawer.name, WDrawer);
};

export default WDrawer;
