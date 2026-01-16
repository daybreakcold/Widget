/**
 * Vue Widget UI - 自定义指令库
 */

import { debounce, throttle, copyToClipboard } from '../utils';

/**
 * v-click-outside - 点击外部指令
 * 用法: v-click-outside="handleClickOutside"
 */
export const clickOutside = {
  bind(el, binding) {
    el._clickOutsideHandler = event => {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value(event);
      }
    };
    document.addEventListener('click', el._clickOutsideHandler);
  },
  unbind(el) {
    document.removeEventListener('click', el._clickOutsideHandler);
    delete el._clickOutsideHandler;
  }
};

/**
 * v-copy - 点击复制指令
 * 用法: v-copy="textToCopy" 或 v-copy:callback="textToCopy"
 */
export const copy = {
  bind(el, binding) {
    el._copyHandler = async () => {
      const text = binding.value;
      const success = await copyToClipboard(text);
      if (binding.arg === 'callback' && typeof binding.modifiers === 'function') {
        binding.modifiers(success);
      }
      if (success) {
        el.dispatchEvent(new CustomEvent('copy-success', { detail: text }));
      } else {
        el.dispatchEvent(new CustomEvent('copy-error'));
      }
    };
    el.addEventListener('click', el._copyHandler);
  },
  update(el, binding) {
    el._copyValue = binding.value;
  },
  unbind(el) {
    el.removeEventListener('click', el._copyHandler);
    delete el._copyHandler;
  }
};

/**
 * v-longpress - 长按指令
 * 用法: v-longpress="handleLongPress" 或 v-longpress:1000="handler" (自定义时长)
 */
export const longpress = {
  bind(el, binding) {
    const duration = parseInt(binding.arg) || 800;
    let timer = null;

    const start = event => {
      if (event.type === 'click' && event.button !== 0) return;
      timer = setTimeout(() => {
        binding.value(event);
      }, duration);
    };

    const cancel = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };

    el._longpressStart = start;
    el._longpressCancel = cancel;

    el.addEventListener('mousedown', start);
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('mouseup', cancel);
    el.addEventListener('mouseleave', cancel);
    el.addEventListener('touchend', cancel);
    el.addEventListener('touchcancel', cancel);
  },
  unbind(el) {
    el.removeEventListener('mousedown', el._longpressStart);
    el.removeEventListener('touchstart', el._longpressStart);
    el.removeEventListener('mouseup', el._longpressCancel);
    el.removeEventListener('mouseleave', el._longpressCancel);
    el.removeEventListener('touchend', el._longpressCancel);
    el.removeEventListener('touchcancel', el._longpressCancel);
  }
};

/**
 * v-debounce - 防抖点击指令
 * 用法: v-debounce="handleClick" 或 v-debounce:500="handler"
 */
export const debounceDirective = {
  bind(el, binding) {
    const delay = parseInt(binding.arg) || 300;
    el._debounceHandler = debounce(event => {
      binding.value(event);
    }, delay);
    el.addEventListener('click', el._debounceHandler);
  },
  unbind(el) {
    el.removeEventListener('click', el._debounceHandler);
    delete el._debounceHandler;
  }
};

/**
 * v-throttle - 节流点击指令
 * 用法: v-throttle="handleClick" 或 v-throttle:500="handler"
 */
export const throttleDirective = {
  bind(el, binding) {
    const delay = parseInt(binding.arg) || 300;
    el._throttleHandler = throttle(event => {
      binding.value(event);
    }, delay, delay);
    el.addEventListener('click', el._throttleHandler);
  },
  unbind(el) {
    el.removeEventListener('click', el._throttleHandler);
    delete el._throttleHandler;
  }
};

/**
 * v-lazy - 图片懒加载指令
 * 用法: v-lazy="imageUrl"
 */
export const lazy = {
  bind(el, binding) {
    el._lazyObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = binding.value;
          img.onload = () => img.classList.add('lazy-loaded');
          img.onerror = () => img.classList.add('lazy-error');
          el._lazyObserver.unobserve(img);
        }
      });
    }, {
      rootMargin: '50px'
    });
    el._lazyObserver.observe(el);
  },
  update(el, binding) {
    if (binding.value !== binding.oldValue) {
      el.src = binding.value;
    }
  },
  unbind(el) {
    if (el._lazyObserver) {
      el._lazyObserver.disconnect();
      delete el._lazyObserver;
    }
  }
};

/**
 * v-focus - 自动聚焦指令
 * 用法: v-focus 或 v-focus="condition"
 */
export const focus = {
  inserted(el, binding) {
    if (binding.value !== false) {
      const input = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'
        ? el
        : el.querySelector('input, textarea');
      if (input) {
        input.focus();
      }
    }
  },
  update(el, binding) {
    if (binding.value && !binding.oldValue) {
      const input = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA'
        ? el
        : el.querySelector('input, textarea');
      if (input) {
        input.focus();
      }
    }
  }
};

/**
 * v-scroll - 滚动加载指令
 * 用法: v-scroll="handleScroll" 或 v-scroll:100="handler" (距离底部100px时触发)
 */
export const scroll = {
  bind(el, binding) {
    const threshold = parseInt(binding.arg) || 50;

    el._scrollHandler = throttle(() => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      if (scrollHeight - scrollTop - clientHeight <= threshold) {
        binding.value();
      }
    }, 100, 200);

    el.addEventListener('scroll', el._scrollHandler);
  },
  unbind(el) {
    el.removeEventListener('scroll', el._scrollHandler);
    delete el._scrollHandler;
  }
};

/**
 * v-drag - 拖拽指令
 * 用法: v-drag 或 v-drag.x (只允许x轴) 或 v-drag.y (只允许y轴)
 */
export const drag = {
  bind(el, binding) {
    el.style.cursor = 'move';
    el.style.position = el.style.position || 'relative';

    const onlyX = binding.modifiers.x;
    const onlyY = binding.modifiers.y;

    let startX, startY, initialX, initialY;

    const onMouseDown = e => {
      e.preventDefault();
      startX = e.clientX;
      startY = e.clientY;
      initialX = el.offsetLeft;
      initialY = el.offsetTop;

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    };

    const onMouseMove = e => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!onlyY) el.style.left = initialX + dx + 'px';
      if (!onlyX) el.style.top = initialY + dy + 'px';

      if (binding.value) {
        binding.value({
          x: el.offsetLeft,
          y: el.offsetTop,
          dx,
          dy
        });
      }
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    el._dragHandler = onMouseDown;
    el.addEventListener('mousedown', onMouseDown);
  },
  unbind(el) {
    el.removeEventListener('mousedown', el._dragHandler);
    delete el._dragHandler;
  }
};

/**
 * v-resize - 监听元素尺寸变化指令
 * 用法: v-resize="handleResize"
 */
export const resize = {
  bind(el, binding) {
    el._resizeObserver = new ResizeObserver(entries => {
      entries.forEach(entry => {
        binding.value({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      });
    });
    el._resizeObserver.observe(el);
  },
  unbind(el) {
    if (el._resizeObserver) {
      el._resizeObserver.disconnect();
      delete el._resizeObserver;
    }
  }
};

/**
 * v-permission - 权限控制指令
 * 用法: v-permission="'admin'" 或 v-permission="['admin', 'editor']"
 */
export const permission = {
  inserted(el, binding) {
    const checkPermission = () => {
      const value = binding.value;
      // 这里需要从全局状态获取用户权限，示例使用 window
      const userPermissions = window.__USER_PERMISSIONS__ || [];

      const required = Array.isArray(value) ? value : [value];
      const hasPermission = required.some(p => userPermissions.includes(p));

      if (!hasPermission) {
        el.parentNode && el.parentNode.removeChild(el);
      }
    };
    checkPermission();
  }
};

/**
 * v-watermark - 水印指令
 * 用法: v-watermark="'水印文字'" 或 v-watermark="{ text: '水印', color: '#ccc' }"
 */
export const watermark = {
  bind(el, binding) {
    const options = typeof binding.value === 'string'
      ? { text: binding.value }
      : binding.value || {};

    const {
      text = '水印',
      color = 'rgba(0, 0, 0, 0.1)',
      fontSize = 14,
      rotate = -20,
      zIndex = 1000
    } = options;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = 200;
    canvas.height = 150;

    ctx.rotate((rotate * Math.PI) / 180);
    ctx.font = `${fontSize}px Arial`;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 20, 80);

    const watermarkDiv = document.createElement('div');
    watermarkDiv.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      background-repeat: repeat;
      background-image: url(${canvas.toDataURL()});
      z-index: ${zIndex};
    `;

    el.style.position = el.style.position || 'relative';
    el.appendChild(watermarkDiv);
    el._watermarkDiv = watermarkDiv;
  },
  unbind(el) {
    if (el._watermarkDiv) {
      el.removeChild(el._watermarkDiv);
      delete el._watermarkDiv;
    }
  }
};

/**
 * v-highlight - 搜索高亮指令
 * 用法: v-highlight="searchKeyword"
 */
export const highlight = {
  update(el, binding) {
    const keyword = binding.value;
    const originalText = el._originalText || el.textContent;
    el._originalText = originalText;

    if (!keyword) {
      el.innerHTML = originalText;
      return;
    }

    const regex = new RegExp(`(${keyword})`, 'gi');
    el.innerHTML = originalText.replace(regex, '<mark class="highlight">$1</mark>');
  }
};

/**
 * v-ellipsis - 文本省略指令
 * 用法: v-ellipsis 或 v-ellipsis:2 (多行省略)
 */
export const ellipsis = {
  bind(el, binding) {
    const lines = parseInt(binding.arg) || 1;

    if (lines === 1) {
      el.style.cssText += `
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      `;
    } else {
      el.style.cssText += `
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: ${lines};
        overflow: hidden;
      `;
    }
  }
};

/**
 * v-loading - 加载状态指令
 * 用法: v-loading="isLoading"
 */
export const loading = {
  bind(el) {
    el.style.position = el.style.position || 'relative';

    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'v-loading-mask';
    loadingDiv.innerHTML = `
      <div class="v-loading-spinner">
        <svg viewBox="0 0 50 50" class="v-loading-circular">
          <circle cx="25" cy="25" r="20" fill="none" class="v-loading-path"></circle>
        </svg>
      </div>
    `;
    loadingDiv.style.cssText = `
      display: none;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.8);
      z-index: 1000;
      justify-content: center;
      align-items: center;
    `;

    el.appendChild(loadingDiv);
    el._loadingDiv = loadingDiv;
  },
  update(el, binding) {
    if (el._loadingDiv) {
      el._loadingDiv.style.display = binding.value ? 'flex' : 'none';
    }
  },
  unbind(el) {
    if (el._loadingDiv) {
      el.removeChild(el._loadingDiv);
      delete el._loadingDiv;
    }
  }
};

/**
 * v-tooltip - 提示指令
 * 用法: v-tooltip="'提示文字'" 或 v-tooltip:top="'提示'" (位置: top/bottom/left/right)
 */
export const tooltip = {
  bind(el, binding) {
    const position = binding.arg || 'top';
    const text = binding.value;

    el.style.position = el.style.position || 'relative';

    const tooltipEl = document.createElement('div');
    tooltipEl.className = `v-tooltip v-tooltip-${position}`;
    tooltipEl.textContent = text;
    tooltipEl.style.cssText = `
      position: absolute;
      padding: 6px 10px;
      background: rgba(0, 0, 0, 0.75);
      color: #fff;
      font-size: 12px;
      border-radius: 4px;
      white-space: nowrap;
      z-index: 1000;
      opacity: 0;
      transition: opacity 0.2s;
      pointer-events: none;
    `;

    // 位置样式
    const positionStyles = {
      top: 'bottom: 100%; left: 50%; transform: translateX(-50%); margin-bottom: 8px;',
      bottom: 'top: 100%; left: 50%; transform: translateX(-50%); margin-top: 8px;',
      left: 'right: 100%; top: 50%; transform: translateY(-50%); margin-right: 8px;',
      right: 'left: 100%; top: 50%; transform: translateY(-50%); margin-left: 8px;'
    };
    tooltipEl.style.cssText += positionStyles[position];

    el.appendChild(tooltipEl);
    el._tooltipEl = tooltipEl;

    el._showTooltip = () => {
      tooltipEl.style.opacity = '1';
    };
    el._hideTooltip = () => {
      tooltipEl.style.opacity = '0';
    };

    el.addEventListener('mouseenter', el._showTooltip);
    el.addEventListener('mouseleave', el._hideTooltip);
  },
  update(el, binding) {
    if (el._tooltipEl) {
      el._tooltipEl.textContent = binding.value;
    }
  },
  unbind(el) {
    el.removeEventListener('mouseenter', el._showTooltip);
    el.removeEventListener('mouseleave', el._hideTooltip);
    if (el._tooltipEl) {
      el.removeChild(el._tooltipEl);
      delete el._tooltipEl;
    }
  }
};

/**
 * v-ripple - 波纹效果指令
 * 用法: v-ripple 或 v-ripple="'#fff'"
 */
export const ripple = {
  bind(el, binding) {
    el.style.position = el.style.position || 'relative';
    el.style.overflow = 'hidden';

    const color = binding.value || 'rgba(0, 0, 0, 0.1)';

    el._rippleHandler = e => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const size = Math.max(rect.width, rect.height) * 2;

      const rippleEl = document.createElement('span');
      rippleEl.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x - size / 2}px;
        top: ${y - size / 2}px;
        background: ${color};
        border-radius: 50%;
        transform: scale(0);
        animation: ripple-effect 0.6s ease-out;
        pointer-events: none;
      `;

      el.appendChild(rippleEl);

      setTimeout(() => {
        rippleEl.remove();
      }, 600);
    };

    el.addEventListener('click', el._rippleHandler);
  },
  unbind(el) {
    el.removeEventListener('click', el._rippleHandler);
    delete el._rippleHandler;
  }
};

// 注册所有指令
export function installDirectives(Vue) {
  Vue.directive('click-outside', clickOutside);
  Vue.directive('copy', copy);
  Vue.directive('longpress', longpress);
  Vue.directive('debounce', debounceDirective);
  Vue.directive('throttle', throttleDirective);
  Vue.directive('lazy', lazy);
  Vue.directive('focus', focus);
  Vue.directive('scroll', scroll);
  Vue.directive('drag', drag);
  Vue.directive('resize', resize);
  Vue.directive('permission', permission);
  Vue.directive('watermark', watermark);
  Vue.directive('highlight', highlight);
  Vue.directive('ellipsis', ellipsis);
  Vue.directive('loading', loading);
  Vue.directive('tooltip', tooltip);
  Vue.directive('ripple', ripple);
}

export default {
  install: installDirectives
};
