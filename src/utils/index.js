/**
 * Vue Widget UI - 工具函数库
 */

// ============================================
// 函数工具
// ============================================

/**
 * 防抖函数
 * @param {Function} fn - 要执行的函数
 * @param {number} delay - 延迟时间(ms)
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

/**
 * 节流函数
 * @param {Function} fn - 要执行的函数
 * @param {number} delay - 延迟时间(ms)
 * @param {number} mustRunDelay - 必须执行的间隔时间(ms)
 * @returns {Function}
 */
export function throttle(fn, delay = 100, mustRunDelay = 300) {
  let timer = null;
  let startTime = Date.now();

  return function (...args) {
    const currentTime = Date.now();
    clearTimeout(timer);

    if (currentTime - startTime >= mustRunDelay) {
      fn.apply(this, args);
      startTime = currentTime;
    } else {
      timer = setTimeout(() => {
        fn.apply(this, args);
      }, delay);
    }
  };
}

/**
 * 深拷贝
 * @param {*} obj - 要拷贝的对象
 * @returns {*}
 */
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item));
  }

  if (obj instanceof Object) {
    const copy = {};
    Object.keys(obj).forEach(key => {
      copy[key] = deepClone(obj[key]);
    });
    return copy;
  }

  return obj;
}

/**
 * 深度合并对象
 * @param {Object} target - 目标对象
 * @param {...Object} sources - 源对象
 * @returns {Object}
 */
export function deepMerge(target, ...sources) {
  if (!sources.length) return target;
  const source = sources.shift();

  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!target[key]) Object.assign(target, { [key]: {} });
        deepMerge(target[key], source[key]);
      } else {
        Object.assign(target, { [key]: source[key] });
      }
    });
  }

  return deepMerge(target, ...sources);
}

// ============================================
// 类型判断
// ============================================

export function isObject(val) {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

export function isArray(val) {
  return Array.isArray(val);
}

export function isFunction(val) {
  return typeof val === 'function';
}

export function isString(val) {
  return typeof val === 'string';
}

export function isNumber(val) {
  return typeof val === 'number' && !isNaN(val);
}

export function isBoolean(val) {
  return typeof val === 'boolean';
}

export function isUndefined(val) {
  return typeof val === 'undefined';
}

export function isNull(val) {
  return val === null;
}

export function isEmpty(val) {
  if (val === null || val === undefined) return true;
  if (typeof val === 'string') return val.trim() === '';
  if (Array.isArray(val)) return val.length === 0;
  if (typeof val === 'object') return Object.keys(val).length === 0;
  return false;
}

// ============================================
// 日期处理
// ============================================

/**
 * 格式化日期
 * @param {Date|number|string} date - 日期
 * @param {string} format - 格式 (YYYY-MM-DD HH:mm:ss)
 * @returns {string}
 */
export function formatDate(date, format = 'YYYY-MM-DD') {
  if (!date) return '';

  const d = new Date(date);
  if (isNaN(d.getTime())) return '';

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

/**
 * 获取相对时间描述
 * @param {Date|number|string} date - 日期
 * @returns {string}
 */
export function timeAgo(date) {
  const d = new Date(date);
  const now = Date.now();
  const diff = now - d.getTime();

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const week = 7 * day;
  const month = 30 * day;
  const year = 365 * day;

  if (diff < minute) return '刚刚';
  if (diff < hour) return Math.floor(diff / minute) + '分钟前';
  if (diff < day) return Math.floor(diff / hour) + '小时前';
  if (diff < week) return Math.floor(diff / day) + '天前';
  if (diff < month) return Math.floor(diff / week) + '周前';
  if (diff < year) return Math.floor(diff / month) + '个月前';
  return Math.floor(diff / year) + '年前';
}

/**
 * 判断是否是闰年
 * @param {number} year - 年份
 * @returns {boolean}
 */
export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * 获取某月的天数
 * @param {number} year - 年份
 * @param {number} month - 月份 (1-12)
 * @returns {number}
 */
export function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

// ============================================
// 数字处理
// ============================================

/**
 * 格式化数字 (千分位)
 * @param {number} num - 数字
 * @param {number} decimals - 小数位数
 * @returns {string}
 */
export function formatNumber(num, decimals = 0) {
  if (!isNumber(num)) return '0';
  return num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 格式化文件大小
 * @param {number} bytes - 字节数
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 生成随机数
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number}
 */
export function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 限制数值范围
 * @param {number} val - 数值
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {number}
 */
export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

// ============================================
// 字符串处理
// ============================================

/**
 * 生成唯一ID
 * @param {string} prefix - 前缀
 * @returns {string}
 */
export function uuid(prefix = '') {
  const random = Math.random().toString(36).substring(2, 10);
  const timestamp = Date.now().toString(36);
  return prefix + random + timestamp;
}

/**
 * 首字母大写
 * @param {string} str - 字符串
 * @returns {string}
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * 驼峰转短横线
 * @param {string} str - 字符串
 * @returns {string}
 */
export function kebabCase(str) {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '');
}

/**
 * 短横线转驼峰
 * @param {string} str - 字符串
 * @returns {string}
 */
export function camelCase(str) {
  return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
}

/**
 * 截断文本
 * @param {string} str - 字符串
 * @param {number} length - 最大长度
 * @param {string} suffix - 后缀
 * @returns {string}
 */
export function truncate(str, length, suffix = '...') {
  if (!str || str.length <= length) return str;
  return str.slice(0, length) + suffix;
}

/**
 * 转义HTML
 * @param {string} str - 字符串
 * @returns {string}
 */
export function escapeHtml(str) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return str.replace(/[&<>"']/g, m => map[m]);
}

// ============================================
// URL 处理
// ============================================

/**
 * 获取URL参数
 * @param {string} url - URL
 * @returns {Object}
 */
export function getQueryParams(url = window.location.href) {
  const params = {};
  const queryString = url.split('?')[1];
  if (!queryString) return params;

  queryString.split('&').forEach(param => {
    const [key, value] = param.split('=');
    params[decodeURIComponent(key)] = decodeURIComponent(value || '');
  });

  return params;
}

/**
 * 构建URL参数
 * @param {Object} params - 参数对象
 * @returns {string}
 */
export function buildQueryString(params) {
  return Object.keys(params)
    .filter(key => params[key] !== undefined && params[key] !== null)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&');
}

// ============================================
// 存储工具
// ============================================

export const storage = {
  /**
   * 获取存储项
   * @param {string} key - 键名
   * @param {*} defaultValue - 默认值
   * @returns {*}
   */
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      if (!item) return defaultValue;
      const { value, expires } = JSON.parse(item);
      if (expires && Date.now() > expires) {
        localStorage.removeItem(key);
        return defaultValue;
      }
      return value;
    } catch {
      return defaultValue;
    }
  },

  /**
   * 设置存储项
   * @param {string} key - 键名
   * @param {*} value - 值
   * @param {number} expires - 过期时间(ms)
   */
  set(key, value, expires = null) {
    const item = {
      value,
      expires: expires ? Date.now() + expires : null
    };
    localStorage.setItem(key, JSON.stringify(item));
  },

  /**
   * 移除存储项
   * @param {string} key - 键名
   */
  remove(key) {
    localStorage.removeItem(key);
  },

  /**
   * 清空存储
   */
  clear() {
    localStorage.clear();
  }
};

export const sessionStorage = {
  get(key, defaultValue = null) {
    try {
      const item = window.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  set(key, value) {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  },

  remove(key) {
    window.sessionStorage.removeItem(key);
  },

  clear() {
    window.sessionStorage.clear();
  }
};

// ============================================
// Cookie 工具
// ============================================

export const cookie = {
  /**
   * 获取Cookie
   * @param {string} name - Cookie名称
   * @returns {string|null}
   */
  get(name) {
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
  },

  /**
   * 设置Cookie
   * @param {string} name - Cookie名称
   * @param {string} value - Cookie值
   * @param {number} days - 过期天数
   * @param {string} path - 路径
   */
  set(name, value, days = 7, path = '/') {
    const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires};path=${path}`;
  },

  /**
   * 删除Cookie
   * @param {string} name - Cookie名称
   */
  remove(name) {
    this.set(name, '', -1);
  }
};

// ============================================
// DOM 工具
// ============================================

/**
 * 添加类名
 * @param {Element} el - 元素
 * @param {string} className - 类名
 */
export function addClass(el, className) {
  if (!el || !className) return;
  el.classList.add(...className.split(' '));
}

/**
 * 移除类名
 * @param {Element} el - 元素
 * @param {string} className - 类名
 */
export function removeClass(el, className) {
  if (!el || !className) return;
  el.classList.remove(...className.split(' '));
}

/**
 * 判断是否有类名
 * @param {Element} el - 元素
 * @param {string} className - 类名
 * @returns {boolean}
 */
export function hasClass(el, className) {
  if (!el || !className) return false;
  return el.classList.contains(className);
}

/**
 * 切换类名
 * @param {Element} el - 元素
 * @param {string} className - 类名
 */
export function toggleClass(el, className) {
  if (!el || !className) return;
  el.classList.toggle(className);
}

/**
 * 获取样式
 * @param {Element} el - 元素
 * @param {string} prop - 属性名
 * @returns {string}
 */
export function getStyle(el, prop) {
  return window.getComputedStyle(el, null).getPropertyValue(prop);
}

/**
 * 设置样式
 * @param {Element} el - 元素
 * @param {Object} styles - 样式对象
 */
export function setStyle(el, styles) {
  Object.keys(styles).forEach(prop => {
    el.style[prop] = styles[prop];
  });
}

/**
 * 获取元素位置
 * @param {Element} el - 元素
 * @returns {Object}
 */
export function getRect(el) {
  return el.getBoundingClientRect();
}

/**
 * 获取滚动位置
 * @returns {Object}
 */
export function getScroll() {
  return {
    top: window.pageYOffset || document.documentElement.scrollTop,
    left: window.pageXOffset || document.documentElement.scrollLeft
  };
}

/**
 * 滚动到指定位置
 * @param {Object} options - 配置
 */
export function scrollTo({ top = 0, left = 0, behavior = 'smooth' } = {}) {
  window.scrollTo({ top, left, behavior });
}

/**
 * 滚动到元素
 * @param {Element|string} target - 目标元素
 * @param {Object} options - 配置
 */
export function scrollToElement(target, options = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', ...options });
}

// ============================================
// 事件工具
// ============================================

/**
 * 绑定事件
 * @param {Element} el - 元素
 * @param {string} event - 事件名
 * @param {Function} handler - 处理函数
 * @param {Object} options - 配置
 */
export function on(el, event, handler, options = false) {
  if (el && event && handler) {
    el.addEventListener(event, handler, options);
  }
}

/**
 * 解绑事件
 * @param {Element} el - 元素
 * @param {string} event - 事件名
 * @param {Function} handler - 处理函数
 * @param {Object} options - 配置
 */
export function off(el, event, handler, options = false) {
  if (el && event && handler) {
    el.removeEventListener(event, handler, options);
  }
}

/**
 * 一次性事件
 * @param {Element} el - 元素
 * @param {string} event - 事件名
 * @param {Function} handler - 处理函数
 */
export function once(el, event, handler) {
  const listener = function (...args) {
    handler.apply(this, args);
    off(el, event, listener);
  };
  on(el, event, listener);
}

// ============================================
// 设备检测
// ============================================

export const device = {
  /**
   * 是否是移动端
   * @returns {boolean}
   */
  isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  },

  /**
   * 是否是iOS
   * @returns {boolean}
   */
  isIOS() {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent);
  },

  /**
   * 是否是Android
   * @returns {boolean}
   */
  isAndroid() {
    return /Android/i.test(navigator.userAgent);
  },

  /**
   * 是否是微信
   * @returns {boolean}
   */
  isWeChat() {
    return /MicroMessenger/i.test(navigator.userAgent);
  },

  /**
   * 获取设备像素比
   * @returns {number}
   */
  getPixelRatio() {
    return window.devicePixelRatio || 1;
  }
};

// ============================================
// 剪贴板工具
// ============================================

/**
 * 复制到剪贴板
 * @param {string} text - 文本
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // 降级方案
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  } catch {
    return false;
  }
}

// ============================================
// 全屏工具
// ============================================

export const fullscreen = {
  /**
   * 进入全屏
   * @param {Element} el - 元素
   */
  enter(el = document.documentElement) {
    if (el.requestFullscreen) {
      el.requestFullscreen();
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    } else if (el.mozRequestFullScreen) {
      el.mozRequestFullScreen();
    } else if (el.msRequestFullscreen) {
      el.msRequestFullscreen();
    }
  },

  /**
   * 退出全屏
   */
  exit() {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  },

  /**
   * 切换全屏
   * @param {Element} el - 元素
   */
  toggle(el) {
    if (this.isFullscreen()) {
      this.exit();
    } else {
      this.enter(el);
    }
  },

  /**
   * 是否全屏
   * @returns {boolean}
   */
  isFullscreen() {
    return !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );
  }
};

// ============================================
// 文件工具
// ============================================

/**
 * 下载文件
 * @param {string} url - 文件URL
 * @param {string} filename - 文件名
 */
export function downloadFile(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * 下载Blob
 * @param {Blob} blob - Blob对象
 * @param {string} filename - 文件名
 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  downloadFile(url, filename);
  URL.revokeObjectURL(url);
}

/**
 * Base64转Blob
 * @param {string} base64 - Base64字符串
 * @param {string} mimeType - MIME类型
 * @returns {Blob}
 */
export function base64ToBlob(base64, mimeType = 'image/png') {
  const byteString = atob(base64.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeType });
}

/**
 * 图片压缩
 * @param {File} file - 图片文件
 * @param {Object} options - 配置
 * @returns {Promise<Blob>}
 */
export function compressImage(file, { quality = 0.8, maxWidth = 1920 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          blob => resolve(blob),
          file.type || 'image/jpeg',
          quality
        );
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ============================================
// 颜色工具
// ============================================

export const color = {
  /**
   * HEX转RGB
   * @param {string} hex - HEX颜色值
   * @returns {Object|null}
   */
  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        }
      : null;
  },

  /**
   * RGB转HEX
   * @param {number} r - 红色值
   * @param {number} g - 绿色值
   * @param {number} b - 蓝色值
   * @returns {string}
   */
  rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
  },

  /**
   * 调整颜色亮度
   * @param {string} hex - HEX颜色值
   * @param {number} percent - 百分比 (-100 ~ 100)
   * @returns {string}
   */
  lighten(hex, percent) {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return hex;

    const adjust = value => {
      const newValue = value + Math.round(2.55 * percent);
      return clamp(newValue, 0, 255);
    };

    return this.rgbToHex(adjust(rgb.r), adjust(rgb.g), adjust(rgb.b));
  },

  /**
   * 生成随机颜色
   * @returns {string}
   */
  random() {
    return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  }
};

// ============================================
// 数组工具
// ============================================

/**
 * 数组去重
 * @param {Array} arr - 数组
 * @param {string} key - 去重键 (可选)
 * @returns {Array}
 */
export function unique(arr, key) {
  if (!key) {
    return [...new Set(arr)];
  }
  const map = new Map();
  return arr.filter(item => {
    if (map.has(item[key])) return false;
    map.set(item[key], true);
    return true;
  });
}

/**
 * 数组分组
 * @param {Array} arr - 数组
 * @param {string|Function} key - 分组键
 * @returns {Object}
 */
export function groupBy(arr, key) {
  return arr.reduce((result, item) => {
    const groupKey = typeof key === 'function' ? key(item) : item[key];
    (result[groupKey] = result[groupKey] || []).push(item);
    return result;
  }, {});
}

/**
 * 数组扁平化
 * @param {Array} arr - 数组
 * @param {number} depth - 深度
 * @returns {Array}
 */
export function flatten(arr, depth = Infinity) {
  return arr.flat(depth);
}

/**
 * 数组随机排序
 * @param {Array} arr - 数组
 * @returns {Array}
 */
export function shuffle(arr) {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * 数组分块
 * @param {Array} arr - 数组
 * @param {number} size - 块大小
 * @returns {Array}
 */
export function chunk(arr, size) {
  const result = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

/**
 * 树形结构转扁平数组
 * @param {Array} tree - 树形数组
 * @param {string} childrenKey - 子节点键名
 * @returns {Array}
 */
export function flattenTree(tree, childrenKey = 'children') {
  const result = [];
  const traverse = nodes => {
    nodes.forEach(node => {
      result.push(node);
      if (node[childrenKey] && node[childrenKey].length) {
        traverse(node[childrenKey]);
      }
    });
  };
  traverse(tree);
  return result;
}

/**
 * 扁平数组转树形结构
 * @param {Array} arr - 扁平数组
 * @param {Object} options - 配置
 * @returns {Array}
 */
export function arrayToTree(arr, { id = 'id', parentId = 'parentId', children = 'children' } = {}) {
  const map = {};
  const result = [];

  arr.forEach(item => {
    map[item[id]] = { ...item, [children]: [] };
  });

  arr.forEach(item => {
    const parent = map[item[parentId]];
    if (parent) {
      parent[children].push(map[item[id]]);
    } else {
      result.push(map[item[id]]);
    }
  });

  return result;
}
