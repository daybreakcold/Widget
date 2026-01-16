/**
 * Vue Widget UI - 国际化模块
 */

import zhCN from './zh-CN';
import enUS from './en-US';

let currentLang = zhCN;
let merged = false;

const locales = {
  'zh-CN': zhCN,
  'en-US': enUS
};

/**
 * 翻译函数
 * @param {string} path - 翻译路径
 * @param {Object} options - 插值选项
 * @returns {string}
 */
export function t(path, options = {}) {
  const keys = path.split('.');
  let value = currentLang;

  for (const key of keys) {
    if (value && typeof value === 'object') {
      value = value[key];
    } else {
      value = undefined;
      break;
    }
  }

  if (typeof value === 'string') {
    // 处理插值 {key}
    return value.replace(/\{(\w+)\}/g, (match, key) => {
      return options[key] !== undefined ? options[key] : match;
    });
  }

  return path;
}

/**
 * 设置语言
 * @param {string|Object} lang - 语言代码或语言包
 */
export function setLocale(lang) {
  if (typeof lang === 'string') {
    if (locales[lang]) {
      currentLang = locales[lang];
    } else {
      console.warn(`[Widget UI] Unknown locale: ${lang}`);
    }
  } else if (typeof lang === 'object') {
    currentLang = lang;
  }
}

/**
 * 获取当前语言包
 * @returns {Object}
 */
export function getLocale() {
  return currentLang;
}

/**
 * 添加语言包
 * @param {string} name - 语言名称
 * @param {Object} messages - 语言包
 */
export function addLocale(name, messages) {
  locales[name] = messages;
}

/**
 * 合并语言包
 * @param {Object} messages - 要合并的消息
 */
export function mergeLocale(messages) {
  currentLang = {
    ...currentLang,
    ...messages
  };
}

/**
 * 使用语言包 (Vue 插件)
 * @param {Vue} Vue - Vue 构造函数
 */
export function useLocale(Vue) {
  Vue.prototype.$t = t;
  Vue.prototype.$setLocale = setLocale;
}

export default {
  t,
  setLocale,
  getLocale,
  addLocale,
  mergeLocale,
  useLocale,
  locales
};
