/**
 * LoadMore 加载更多组件
 */

const WLoadMore = {
  name: 'WLoadMore',
  props: {
    loading: Boolean,
    finished: Boolean,
    error: Boolean,
    offset: { type: Number, default: 300 },
    loadingText: { type: String, default: '加载中...' },
    finishedText: { type: String, default: '没有更多了' },
    errorText: { type: String, default: '请求失败，点击重新加载' },
    immediateCheck: { type: Boolean, default: true },
    disabled: Boolean
  },
  data() {
    return { checking: false };
  },
  computed: {
    isFinished() { return this.finished && !this.loading; }
  },
  mounted() {
    this.scroller = this.getScroller();
    this.scroller.addEventListener('scroll', this.check);
    if (this.immediateCheck) this.check();
  },
  beforeDestroy() {
    this.scroller.removeEventListener('scroll', this.check);
  },
  methods: {
    getScroller() {
      let el = this.$el;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = window.getComputedStyle(el);
        if (/(auto|scroll)/.test(style.overflowY)) return el;
        el = el.parentNode;
      }
      return window;
    },
    check() {
      if (this.loading || this.finished || this.disabled || this.error || this.checking) return;

      this.checking = true;
      this.$nextTick(() => {
        const scrollerRect = this.scroller === window
          ? { bottom: window.innerHeight }
          : this.scroller.getBoundingClientRect();
        const placeholderRect = this.$refs.placeholder.getBoundingClientRect();
        const isReached = scrollerRect.bottom + this.offset >= placeholderRect.top;

        if (isReached) this.$emit('load');
        this.checking = false;
      });
    },
    clickErrorText() {
      this.$emit('update:error', false);
      this.check();
    }
  },
  render(h) {
    const placeholder = h('div', { ref: 'placeholder', class: 'w-load-more__placeholder' });

    let tip = null;
    if (this.loading) {
      tip = h('div', { class: 'w-load-more__loading' }, [
        this.$slots.loading || [h('span', { class: 'w-load-more__spinner' }), this.loadingText]
      ]);
    } else if (this.error) {
      tip = h('div', { class: 'w-load-more__error', on: { click: this.clickErrorText } },
        this.$slots.error || this.errorText
      );
    } else if (this.finished) {
      tip = h('div', { class: 'w-load-more__finished' }, this.$slots.finished || this.finishedText);
    }

    return h('div', { class: 'w-load-more' }, [this.$slots.default, placeholder, tip]);
  }
};

WLoadMore.install = function(Vue) { Vue.component(WLoadMore.name, WLoadMore); };
export default WLoadMore;
