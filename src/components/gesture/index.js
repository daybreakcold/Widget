/**
 * Gesture 手势组件
 */

const WGesture = {
  name: 'WGesture',
  props: {
    disabled: Boolean,
    preventDefault: Boolean
  },
  data() {
    return {
      startX: 0,
      startY: 0,
      startTime: 0,
      lastTapTime: 0,
      touchCount: 0,
      startDistance: 0,
      startAngle: 0
    };
  },
  methods: {
    getDistance(touches) {
      const [t1, t2] = touches;
      return Math.sqrt(Math.pow(t2.clientX - t1.clientX, 2) + Math.pow(t2.clientY - t1.clientY, 2));
    },
    getAngle(touches) {
      const [t1, t2] = touches;
      return Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX) * 180 / Math.PI;
    },
    onTouchStart(e) {
      if (this.disabled) return;
      if (this.preventDefault) e.preventDefault();

      this.startTime = Date.now();
      this.touchCount = e.touches.length;

      if (e.touches.length === 1) {
        this.startX = e.touches[0].clientX;
        this.startY = e.touches[0].clientY;
        this.$emit('touchstart', { x: this.startX, y: this.startY, event: e });
      } else if (e.touches.length === 2) {
        this.startDistance = this.getDistance(e.touches);
        this.startAngle = this.getAngle(e.touches);
        this.$emit('pinchstart', { distance: this.startDistance, angle: this.startAngle, event: e });
      }
    },
    onTouchMove(e) {
      if (this.disabled) return;
      if (this.preventDefault) e.preventDefault();

      if (e.touches.length === 1) {
        const x = e.touches[0].clientX;
        const y = e.touches[0].clientY;
        const deltaX = x - this.startX;
        const deltaY = y - this.startY;

        this.$emit('pan', { x, y, deltaX, deltaY, direction: this.getDirection(deltaX, deltaY), event: e });
      } else if (e.touches.length === 2) {
        const distance = this.getDistance(e.touches);
        const angle = this.getAngle(e.touches);
        const scale = distance / this.startDistance;
        const rotation = angle - this.startAngle;

        this.$emit('pinch', { scale, rotation, distance, angle, event: e });
      }
    },
    onTouchEnd(e) {
      if (this.disabled) return;

      const duration = Date.now() - this.startTime;
      const x = e.changedTouches[0].clientX;
      const y = e.changedTouches[0].clientY;
      const deltaX = x - this.startX;
      const deltaY = y - this.startY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      // Tap detection
      if (duration < 300 && distance < 10) {
        const now = Date.now();
        if (now - this.lastTapTime < 300) {
          this.$emit('doubletap', { x, y, event: e });
          this.lastTapTime = 0;
        } else {
          this.$emit('tap', { x, y, event: e });
          this.lastTapTime = now;
        }
      }

      // Swipe detection
      if (duration < 300 && distance > 30) {
        const direction = this.getDirection(deltaX, deltaY);
        this.$emit('swipe', { direction, deltaX, deltaY, event: e });
        this.$emit(`swipe${direction}`, { deltaX, deltaY, event: e });
      }

      // Long press detection handled by timer in touchstart
      this.$emit('touchend', { x, y, deltaX, deltaY, duration, event: e });
    },
    getDirection(deltaX, deltaY) {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        return deltaX > 0 ? 'right' : 'left';
      }
      return deltaY > 0 ? 'down' : 'up';
    }
  },
  render(h) {
    return h('div', {
      class: 'w-gesture',
      on: {
        touchstart: this.onTouchStart,
        touchmove: this.onTouchMove,
        touchend: this.onTouchEnd,
        touchcancel: this.onTouchEnd
      }
    }, this.$slots.default);
  }
};

WGesture.install = function(Vue) { Vue.component(WGesture.name, WGesture); };
export default WGesture;
