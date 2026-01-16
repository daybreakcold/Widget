/**
 * Tooltip 文字提示组件
 */

const WTooltip = {
  name: 'WTooltip',

  props: {
    content: String,
    placement: {
      type: String,
      default: 'top',
      validator: v => ['top', 'top-start', 'top-end', 'bottom', 'bottom-start', 'bottom-end', 'left', 'left-start', 'left-end', 'right', 'right-start', 'right-end'].includes(v)
    },
    disabled: Boolean,
    effect: {
      type: String,
      default: 'dark',
      validator: v => ['dark', 'light'].includes(v)
    },
    visibleArrow: {
      type: Boolean,
      default: true
    },
    openDelay: {
      type: Number,
      default: 0
    },
    hideAfter: {
      type: Number,
      default: 0
    },
    manual: Boolean,
    enterable: {
      type: Boolean,
      default: true
    },
    offset: {
      type: Number,
      default: 0
    },
    tabindex: {
      type: Number,
      default: 0
    }
  },

  data() {
    return {
      visible: false,
      referenceElm: null,
      popperElm: null
    };
  },

  watch: {
    visible(val) {
      if (val) {
        this.updatePopper();
      }
    }
  },

  mounted() {
    this.referenceElm = this.$el.children[0];
    if (!this.manual) {
      this.bindEvents();
    }
  },

  beforeDestroy() {
    this.unbindEvents();
  },

  methods: {
    show() {
      if (this.disabled) return;
      this.visible = true;
    },

    hide() {
      this.visible = false;
    },

    toggle() {
      this.visible = !this.visible;
    },

    bindEvents() {
      const reference = this.referenceElm;
      if (reference) {
        reference.addEventListener('mouseenter', this.handleMouseEnter);
        reference.addEventListener('mouseleave', this.handleMouseLeave);
        reference.addEventListener('focus', this.handleFocus);
        reference.addEventListener('blur', this.handleBlur);
      }
    },

    unbindEvents() {
      const reference = this.referenceElm;
      if (reference) {
        reference.removeEventListener('mouseenter', this.handleMouseEnter);
        reference.removeEventListener('mouseleave', this.handleMouseLeave);
        reference.removeEventListener('focus', this.handleFocus);
        reference.removeEventListener('blur', this.handleBlur);
      }
    },

    handleMouseEnter() {
      clearTimeout(this._timer);
      if (this.openDelay) {
        this._timer = setTimeout(() => {
          this.show();
        }, this.openDelay);
      } else {
        this.show();
      }

      if (this.hideAfter > 0) {
        setTimeout(() => {
          this.hide();
        }, this.hideAfter);
      }
    },

    handleMouseLeave() {
      clearTimeout(this._timer);
      this._timer = setTimeout(() => {
        this.hide();
      }, 200);
    },

    handleFocus() {
      this.show();
    },

    handleBlur() {
      this.hide();
    },

    handlePopperMouseEnter() {
      if (this.enterable) {
        clearTimeout(this._timer);
      }
    },

    handlePopperMouseLeave() {
      this.handleMouseLeave();
    },

    updatePopper() {
      this.$nextTick(() => {
        if (this.popperElm && this.referenceElm) {
          this.calculatePosition();
        }
      });
    },

    calculatePosition() {
      const reference = this.referenceElm;
      const popper = this.popperElm;
      if (!reference || !popper) return;

      const refRect = reference.getBoundingClientRect();
      const popRect = popper.getBoundingClientRect();

      let top = 0;
      let left = 0;

      const placement = this.placement;
      const offset = this.offset;

      if (placement.startsWith('top')) {
        top = refRect.top - popRect.height - 10;
        left = refRect.left + (refRect.width - popRect.width) / 2;
      } else if (placement.startsWith('bottom')) {
        top = refRect.bottom + 10;
        left = refRect.left + (refRect.width - popRect.width) / 2;
      } else if (placement.startsWith('left')) {
        top = refRect.top + (refRect.height - popRect.height) / 2;
        left = refRect.left - popRect.width - 10;
      } else if (placement.startsWith('right')) {
        top = refRect.top + (refRect.height - popRect.height) / 2;
        left = refRect.right + 10;
      }

      if (placement.endsWith('-start')) {
        if (placement.startsWith('top') || placement.startsWith('bottom')) {
          left = refRect.left;
        } else {
          top = refRect.top;
        }
      } else if (placement.endsWith('-end')) {
        if (placement.startsWith('top') || placement.startsWith('bottom')) {
          left = refRect.right - popRect.width;
        } else {
          top = refRect.bottom - popRect.height;
        }
      }

      popper.style.top = `${top + window.scrollY + offset}px`;
      popper.style.left = `${left + window.scrollX}px`;
    }
  },

  render(h) {
    const popper = h('transition', { props: { name: 'w-tooltip-fade' } }, [
      h('div', {
        ref: 'popper',
        class: ['w-tooltip__popper', `is-${this.effect}`, `w-tooltip--${this.placement}`],
        style: { position: 'absolute', zIndex: 2000 },
        directives: [{ name: 'show', value: this.visible }],
        on: {
          mouseenter: this.handlePopperMouseEnter,
          mouseleave: this.handlePopperMouseLeave
        }
      }, [
        this.$slots.content || this.content,
        this.visibleArrow ? h('div', { class: 'w-tooltip__arrow' }) : null
      ])
    ]);

    this.$nextTick(() => {
      this.popperElm = this.$refs.popper;
    });

    return h('div', { class: 'w-tooltip' }, [
      this.$slots.default,
      popper
    ]);
  }
};

WTooltip.install = function(Vue) {
  Vue.component(WTooltip.name, WTooltip);
};

export default WTooltip;
