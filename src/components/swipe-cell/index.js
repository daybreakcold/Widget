/**
 * SwipeCell 滑动单元格
 */

const WSwipeCell = {
  name: 'WSwipeCell',
  props: {
    disabled: Boolean,
    leftWidth: { type: Number, default: 0 },
    rightWidth: { type: Number, default: 0 },
    beforeClose: Function,
    stopPropagation: Boolean
  },
  data() {
    return { offset: 0, dragging: false, startX: 0, startOffset: 0, opened: null };
  },
  computed: {
    wrapperStyle() { return { transform: `translateX(${this.offset}px)` }; }
  },
  methods: {
    onTouchStart(e) {
      if (this.disabled) return;
      this.startX = e.touches[0].clientX;
      this.startOffset = this.offset;
      this.dragging = true;
    },
    onTouchMove(e) {
      if (!this.dragging) return;
      const deltaX = e.touches[0].clientX - this.startX;
      let newOffset = this.startOffset + deltaX;

      // Limit the offset
      if (newOffset > 0) newOffset = Math.min(newOffset, this.leftWidth);
      else newOffset = Math.max(newOffset, -this.rightWidth);

      this.offset = newOffset;
      if (this.stopPropagation) e.stopPropagation();
    },
    onTouchEnd() {
      if (!this.dragging) return;
      this.dragging = false;

      const threshold = 0.3;
      if (this.offset > 0) {
        this.opened = this.offset > this.leftWidth * threshold ? 'left' : null;
        this.offset = this.opened === 'left' ? this.leftWidth : 0;
      } else if (this.offset < 0) {
        this.opened = Math.abs(this.offset) > this.rightWidth * threshold ? 'right' : null;
        this.offset = this.opened === 'right' ? -this.rightWidth : 0;
      }
      this.$emit('open', { position: this.opened, name: this.name });
    },
    close(position) {
      if (this.beforeClose) {
        this.beforeClose({ position, instance: this, callback: this.doClose });
      } else {
        this.doClose();
      }
    },
    doClose() {
      this.offset = 0;
      this.opened = null;
      this.$emit('close', { position: this.opened, name: this.name });
    },
    open(position) {
      this.offset = position === 'left' ? this.leftWidth : -this.rightWidth;
      this.opened = position;
      this.$emit('open', { position, name: this.name });
    }
  },
  render(h) {
    const leftSlot = this.$slots.left
      ? h('div', { class: 'w-swipe-cell__left', style: { width: this.leftWidth + 'px' } }, this.$slots.left)
      : null;

    const rightSlot = this.$slots.right
      ? h('div', { class: 'w-swipe-cell__right', style: { width: this.rightWidth + 'px' } }, this.$slots.right)
      : null;

    return h('div', {
      class: 'w-swipe-cell',
      on: { touchstart: this.onTouchStart, touchmove: this.onTouchMove, touchend: this.onTouchEnd }
    }, [
      h('div', { class: 'w-swipe-cell__wrapper', style: this.wrapperStyle }, [
        leftSlot,
        h('div', { class: 'w-swipe-cell__content' }, this.$slots.default),
        rightSlot
      ])
    ]);
  }
};

WSwipeCell.install = function(Vue) { Vue.component(WSwipeCell.name, WSwipeCell); };
export default WSwipeCell;
