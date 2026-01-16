/**
 * Vue Widget UI - 动画模块
 */

/**
 * 缓动函数集合
 */
export const easings = {
  linear: t => t,
  easeInQuad: t => t * t,
  easeOutQuad: t => t * (2 - t),
  easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  easeInCubic: t => t * t * t,
  easeOutCubic: t => (--t) * t * t + 1,
  easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  easeInQuart: t => t * t * t * t,
  easeOutQuart: t => 1 - (--t) * t * t * t,
  easeInOutQuart: t => t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t,
  easeInQuint: t => t * t * t * t * t,
  easeOutQuint: t => 1 + (--t) * t * t * t * t,
  easeInOutQuint: t => t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * (--t) * t * t * t * t,
  easeInElastic: t => t === 0 ? 0 : t === 1 ? 1 : -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * ((2 * Math.PI) / 3)),
  easeOutElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1,
  easeOutBounce: t => {
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  }
};

/**
 * 动画执行器
 * @param {Object} options - 配置选项
 * @returns {Object} - 动画控制器
 */
export function animate(options) {
  const { from = 0, to = 1, duration = 300, easing = 'easeOutQuad', onUpdate, onComplete } = options;
  const easingFn = typeof easing === 'function' ? easing : easings[easing] || easings.linear;
  const startTime = performance.now();
  let animationId = null;
  let cancelled = false;

  function step(currentTime) {
    if (cancelled) return;
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easingFn(progress);
    const currentValue = from + (to - from) * easedProgress;

    if (onUpdate) onUpdate(currentValue, progress);

    if (progress < 1) {
      animationId = requestAnimationFrame(step);
    } else if (onComplete) {
      onComplete();
    }
  }

  animationId = requestAnimationFrame(step);

  return {
    cancel() {
      cancelled = true;
      if (animationId) cancelAnimationFrame(animationId);
    }
  };
}

/**
 * 数字滚动动画
 * @param {HTMLElement} el - 目标元素
 * @param {number} from - 起始值
 * @param {number} to - 目标值
 * @param {Object} options - 配置选项
 */
export function animateNumber(el, from, to, options = {}) {
  const { duration = 1000, decimals = 0, separator = ',', prefix = '', suffix = '', easing = 'easeOutQuad' } = options;

  return animate({
    from,
    to,
    duration,
    easing,
    onUpdate(value) {
      let formatted = value.toFixed(decimals);
      if (separator) {
        const parts = formatted.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
        formatted = parts.join('.');
      }
      el.textContent = prefix + formatted + suffix;
    }
  });
}

/**
 * 打字机效果
 * @param {HTMLElement} el - 目标元素
 * @param {string} text - 文本内容
 * @param {Object} options - 配置选项
 */
export function typewriter(el, text, options = {}) {
  const { speed = 50, cursor = true, cursorChar = '|', loop = false, loopDelay = 1000, onComplete } = options;
  let index = 0;
  let isDeleting = false;
  let timer = null;

  function type() {
    if (isDeleting) {
      el.textContent = text.substring(0, index - 1) + (cursor ? cursorChar : '');
      index--;
      if (index === 0) {
        isDeleting = false;
        timer = setTimeout(type, loopDelay);
        return;
      }
    } else {
      el.textContent = text.substring(0, index + 1) + (cursor ? cursorChar : '');
      index++;
      if (index === text.length) {
        if (loop) {
          isDeleting = true;
          timer = setTimeout(type, loopDelay);
          return;
        }
        if (onComplete) onComplete();
        return;
      }
    }
    timer = setTimeout(type, isDeleting ? speed / 2 : speed);
  }

  type();

  return {
    stop() {
      if (timer) clearTimeout(timer);
    }
  };
}

/**
 * 平滑滚动到指定位置
 * @param {Object} options - 配置选项
 */
export function scrollTo(options = {}) {
  const { target = 0, duration = 500, easing = 'easeOutQuad', container = window, onComplete } = options;
  const isWindow = container === window;
  const startPosition = isWindow
    ? window.pageYOffset || document.documentElement.scrollTop
    : container.scrollTop;
  const targetPosition = typeof target === 'number'
    ? target
    : (typeof target === 'string' ? document.querySelector(target)?.offsetTop : target.offsetTop) || 0;

  return animate({
    from: startPosition,
    to: targetPosition,
    duration,
    easing,
    onUpdate(value) {
      if (isWindow) {
        window.scrollTo(0, value);
      } else {
        container.scrollTop = value;
      }
    },
    onComplete
  });
}

/**
 * 元素进入视口动画
 * @param {string} selector - 选择器
 * @param {Object} options - 配置选项
 */
export function animateOnScroll(selector, options = {}) {
  const { threshold = 0.1, rootMargin = '0px', animationClass = 'animate-in', once = true } = options;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add(animationClass);
        if (once) observer.unobserve(entry.target);
      } else if (!once) {
        entry.target.classList.remove(animationClass);
      }
    });
  }, { threshold, rootMargin });

  document.querySelectorAll(selector).forEach(el => observer.observe(el));

  return {
    destroy() {
      observer.disconnect();
    }
  };
}

/**
 * 波纹效果
 * @param {HTMLElement} el - 目标元素
 * @param {MouseEvent} event - 鼠标事件
 * @param {Object} options - 配置选项
 */
export function ripple(el, event, options = {}) {
  const { color = 'rgba(0, 0, 0, 0.1)', duration = 600 } = options;
  const rect = el.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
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
    opacity: 1;
    pointer-events: none;
    animation: ripple-animation ${duration}ms ease-out forwards;
  `;

  el.style.position = el.style.position || 'relative';
  el.style.overflow = 'hidden';
  el.appendChild(rippleEl);

  setTimeout(() => rippleEl.remove(), duration);
}

/**
 * 翻转卡片效果
 * @param {HTMLElement} el - 目标元素
 * @param {boolean} flipped - 是否翻转
 */
export function flipCard(el, flipped) {
  el.style.transform = flipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
}

/**
 * 抖动效果
 * @param {HTMLElement} el - 目标元素
 * @param {Object} options - 配置选项
 */
export function shake(el, options = {}) {
  const { duration = 500, intensity = 5 } = options;
  el.style.animation = `shake ${duration}ms ease-in-out`;
  setTimeout(() => {
    el.style.animation = '';
  }, duration);
}

/**
 * 脉冲效果
 * @param {HTMLElement} el - 目标元素
 * @param {Object} options - 配置选项
 */
export function pulse(el, options = {}) {
  const { duration = 500, scale = 1.05 } = options;
  el.style.animation = `pulse ${duration}ms ease-in-out`;
  setTimeout(() => {
    el.style.animation = '';
  }, duration);
}

export default {
  easings,
  animate,
  animateNumber,
  typewriter,
  scrollTo,
  animateOnScroll,
  ripple,
  flipCard,
  shake,
  pulse
};
