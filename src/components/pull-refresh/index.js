/**
 * PullRefresh 下拉刷新组件
 */

const WPullRefresh = {
  name: 'WPullRefresh',
  props: {
    value: Boolean,
    pullingText: { type: String, default: '下拉即可刷新...' },
    loosingText: { type: String, default: '释放即可刷新...' },
    loadingText: { type: String, default: '加载中...' },
    successText: String,
    successDuration: { type: Number, default: 500 },
    headHeight: { type: Number, default: 50 },
    pullDistance: Number,
    disabled: Boolean
  },
  data() {
    return {
      status: 'normal', // normal, pulling, loosing, loading, success
      distance: 0,
      startY: 0,
      deltaY: 0
    };
  },
  computed: {
    touchable() { return this.status !== 'loading' && this.status !== 'success' && !this.disabled; },
    headStyle() { return { height: this.headHeight + 'px' }; },
    trackStyle() { return { transform: `translateY(${this.distance}px)` }; },
    statusText() {
      const texts = { pulling: this.pullingText, loosing: this.loosingText, loading: this.loadingText, success: this.successText };
      return texts[this.status] || '';
    }
  },
  watch: {
    value(val) { if (!val && this.status === 'loading') this.setStatus(this.successText ? 'success' : 'normal'); }
  },
  methods: {
    onTouchStart(e) {
      if (!this.touchable) return;
      this.startY = e.touches[0].clientY;
      this.deltaY = 0;
    },
    onTouchMove(e) {
      if (!this.touchable) return;
      const touch = e.touches[0];
      this.deltaY = touch.clientY - this.startY;
      if (this.deltaY > 0 && this.isScrollTop()) {
        e.preventDefault();
        this.distance = this.ease(this.deltaY);
        this.setStatus(this.distance >= (this.pullDistance || this.headHeight) ? 'loosing' : 'pulling');
      }
    },
    onTouchEnd() {
      if (!this.touchable) return;
      if (this.status === 'loosing') {
        this.setStatus('loading');
        this.$emit('input', true);
        this.$emit('refresh');
      }
      this.distance = this.status === 'loading' ? this.headHeight : 0;
    },
    isScrollTop() { return this.$el.scrollTop === 0; },
    ease(distance) { return Math.min(distance, this.headHeight * 2) / 2; },
    setStatus(status) {
      this.status = status;
      if (status === 'success') {
        setTimeout(() => {
          this.distance = 0;
          this.status = 'normal';
        }, this.successDuration);
      }
    }
  },
  render(h) {
    const head = h('div', { class: 'w-pull-refresh__head', style: this.headStyle }, [
      this.$slots[this.status] || h('div', { class: 'w-pull-refresh__text' }, [
        this.status === 'loading' ? h('span', { class: 'w-pull-refresh__loading' }) : null,
        this.statusText
      ])
    ]);
    return h('div', {
      class: 'w-pull-refresh',
      on: { touchstart: this.onTouchStart, touchmove: this.onTouchMove, touchend: this.onTouchEnd }
    }, [h('div', { class: 'w-pull-refresh__track', style: this.trackStyle }, [head, this.$slots.default])]);
  }
};

WPullRefresh.install = function(Vue) { Vue.component(WPullRefresh.name, WPullRefresh); };
export default WPullRefresh;
