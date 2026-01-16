/**
 * 图片懒加载模块
 * 提供 jQuery 版本和原生 JS 版本两种实现
 */

// ============================================
// 节流函数 - 优化滚动事件性能
// ============================================
function throttle(fn, delay, time) {
  var timeout = null;
  var startTime = new Date().getTime();

  return function () {
    var context = this;
    var args = arguments;
    var curTime = new Date().getTime();

    clearTimeout(timeout);

    // 如果达到了规定的触发时间间隔，立即触发
    if (curTime - startTime >= time) {
      fn.apply(context, args);
      startTime = curTime;
    } else {
      // 没达到触发间隔，设定定时器延迟执行
      timeout = setTimeout(function () {
        fn.apply(context, args);
      }, delay);
    }
  };
}

// ============================================
// jQuery 版本懒加载
// ============================================
var jQueryLazyload = (function () {
  if (typeof $ === 'undefined') {
    return null;
  }

  var loadedIndex = 0;

  function load() {
    var $images = $('img[data-src]');
    var imgCount = $images.length;
    var windowHeight = $(window).height();
    var scrollTop = $(window).scrollTop();

    for (var i = loadedIndex; i < imgCount; i++) {
      var $img = $images.eq(i);
      if ($img.offset().top < windowHeight + scrollTop) {
        var src = $img.attr('data-src');
        if (src && $img.attr('src') === 'default.jpg') {
          $img.attr('src', src);
          loadedIndex = i + 1;
        }
      }
    }
  }

  return {
    init: function () {
      load();
      $(window).scroll(throttle(load, 100, 300));
    }
  };
})();

// ============================================
// 原生 JS 版本懒加载
// ============================================
var nativeLazyload = (function () {
  var loadedIndex = 0;

  function load() {
    var images = document.querySelectorAll('img[data-src]');
    var imgCount = images.length;
    var seeHeight = document.documentElement.clientHeight;
    var scrollTop = document.documentElement.scrollTop || document.body.scrollTop;

    for (var i = loadedIndex; i < imgCount; i++) {
      var img = images[i];
      if (img.offsetTop < seeHeight + scrollTop) {
        var src = img.getAttribute('data-src');
        if (src && img.getAttribute('src') === 'default.jpg') {
          img.src = src;
          loadedIndex = i + 1;
        }
      }
    }
  }

  return {
    init: function () {
      load();
      window.addEventListener('scroll', throttle(load, 100, 300));
    }
  };
})();

// ============================================
// 自动初始化 - 优先使用原生版本
// ============================================
(function () {
  if (document.readyState === 'complete') {
    nativeLazyload.init();
  } else {
    window.addEventListener('DOMContentLoaded', function () {
      nativeLazyload.init();
    });
  }
})();
