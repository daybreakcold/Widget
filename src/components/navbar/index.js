/**
 * Navbar 导航栏组件
 */

const WNavbar = {
  name: 'WNavbar',
  props: {
    title: String,
    leftText: String,
    rightText: String,
    leftArrow: Boolean,
    fixed: Boolean,
    placeholder: Boolean,
    zIndex: { type: Number, default: 100 },
    border: { type: Boolean, default: true },
    safeAreaInsetTop: Boolean
  },
  computed: {
    classes() {
      return ['w-navbar', { 'w-navbar--fixed': this.fixed, 'w-navbar--border': this.border }];
    },
    style() {
      return { zIndex: this.zIndex };
    }
  },
  methods: {
    onClickLeft() { this.$emit('click-left'); },
    onClickRight() { this.$emit('click-right'); }
  },
  render(h) {
    const left = h('div', { class: 'w-navbar__left', on: { click: this.onClickLeft } }, [
      this.leftArrow ? h('span', { class: 'w-navbar__arrow' }, '←') : null,
      this.$slots.left || (this.leftText ? h('span', { class: 'w-navbar__text' }, this.leftText) : null)
    ]);

    const title = h('div', { class: 'w-navbar__title' }, this.$slots.title || this.title);

    const right = h('div', { class: 'w-navbar__right', on: { click: this.onClickRight } }, [
      this.$slots.right || (this.rightText ? h('span', { class: 'w-navbar__text' }, this.rightText) : null)
    ]);

    const navbar = h('div', { class: this.classes, style: this.style }, [left, title, right]);

    if (this.fixed && this.placeholder) {
      return h('div', { class: 'w-navbar__placeholder' }, [navbar]);
    }
    return navbar;
  }
};

WNavbar.install = function(Vue) { Vue.component(WNavbar.name, WNavbar); };
export default WNavbar;
