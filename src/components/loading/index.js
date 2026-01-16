/**
 * Loading 加载组件
 */

const WLoading = {
  name: 'WLoading',
  props: {
    visible: { type: Boolean, default: true },
    text: String,
    spinner: String,
    background: String,
    fullscreen: Boolean,
    lock: Boolean,
    customClass: String
  },
  computed: {
    loadingStyle() {
      return { backgroundColor: this.background || 'rgba(255, 255, 255, 0.9)' };
    }
  },
  render(h) {
    if (!this.visible) return null;

    const spinner = this.spinner
      ? h('i', { class: ['w-loading__spinner', this.spinner] })
      : h('div', { class: 'w-loading__spinner' }, [
          h('svg', { class: 'circular', attrs: { viewBox: '25 25 50 50' } }, [
            h('circle', { class: 'path', attrs: { cx: '50', cy: '50', r: '20', fill: 'none' } })
          ])
        ]);

    const text = this.text ? h('p', { class: 'w-loading__text' }, this.text) : null;

    return h('div', {
      class: ['w-loading', { 'is-fullscreen': this.fullscreen }, this.customClass],
      style: this.loadingStyle
    }, [
      h('div', { class: 'w-loading__content' }, [spinner, text])
    ]);
  }
};

// Loading directive
const loadingDirective = {
  bind(el, binding, vnode) {
    const mask = document.createElement('div');
    mask.className = 'w-loading-mask';
    mask.innerHTML = `
      <div class="w-loading">
        <div class="w-loading__content">
          <div class="w-loading__spinner">
            <svg class="circular" viewBox="25 25 50 50">
              <circle class="path" cx="50" cy="50" r="20" fill="none"></circle>
            </svg>
          </div>
          ${el.getAttribute('w-loading-text') ? `<p class="w-loading__text">${el.getAttribute('w-loading-text')}</p>` : ''}
        </div>
      </div>
    `;
    el.__loading_mask__ = mask;

    if (binding.value) {
      el.style.position = 'relative';
      el.appendChild(mask);
    }
  },
  update(el, binding) {
    if (binding.value !== binding.oldValue) {
      if (binding.value) {
        el.style.position = 'relative';
        el.appendChild(el.__loading_mask__);
      } else if (el.__loading_mask__ && el.__loading_mask__.parentNode) {
        el.__loading_mask__.parentNode.removeChild(el.__loading_mask__);
      }
    }
  },
  unbind(el) {
    if (el.__loading_mask__ && el.__loading_mask__.parentNode) {
      el.__loading_mask__.parentNode.removeChild(el.__loading_mask__);
    }
    delete el.__loading_mask__;
  }
};

// Loading service
const Loading = {
  instance: null,

  service(options = {}) {
    const target = options.target
      ? (typeof options.target === 'string' ? document.querySelector(options.target) : options.target)
      : document.body;

    const mask = document.createElement('div');
    mask.className = 'w-loading-mask' + (options.fullscreen ? ' is-fullscreen' : '');
    mask.style.backgroundColor = options.background || 'rgba(255, 255, 255, 0.9)';
    mask.innerHTML = `
      <div class="w-loading">
        <div class="w-loading__content">
          <div class="w-loading__spinner">
            <svg class="circular" viewBox="25 25 50 50">
              <circle class="path" cx="50" cy="50" r="20" fill="none"></circle>
            </svg>
          </div>
          ${options.text ? `<p class="w-loading__text">${options.text}</p>` : ''}
        </div>
      </div>
    `;

    if (!options.fullscreen) target.style.position = 'relative';
    if (options.lock) document.body.style.overflow = 'hidden';

    target.appendChild(mask);

    return {
      close() {
        if (mask.parentNode) mask.parentNode.removeChild(mask);
        if (options.lock) document.body.style.overflow = '';
      }
    };
  }
};

WLoading.install = function(Vue) {
  Vue.component(WLoading.name, WLoading);
  Vue.directive('loading', loadingDirective);
  Vue.prototype.$loading = Loading.service;
};

WLoading.directive = loadingDirective;
WLoading.service = Loading.service;

export default WLoading;
