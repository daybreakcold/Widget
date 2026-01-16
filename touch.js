/**
 * 触摸滚动模块
 * 实现移动端触摸滚动和缓动动画
 */

/**
 * 缓动动画函数
 * @param {number} duration - 动画持续时间(ms)
 * @param {function} callback - 每帧回调函数，参数为进度(0-1)
 */
function animation(duration, callback) {
  var startTime = Date.now();

  function step() {
    var currentTime = Date.now();
    var progress = Math.min((currentTime - startTime) / duration, 1);

    // 使用 easeOutCubic 缓动函数
    var easedProgress = 1 - Math.pow(1 - progress, 3);
    callback(easedProgress);

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

/**
 * 初始化触摸滚动
 * @param {HTMLElement|string} container - 滚动容器元素或选择器
 * @param {HTMLElement|string} content - 内容元素或选择器
 */
function initTouchScroll(container, content) {
  var $container = typeof container === 'string'
    ? document.querySelector(container)
    : container;

  var $content = typeof content === 'string'
    ? document.querySelector(content)
    : content;

  if (!$container || !$content) {
    console.warn('TouchScroll: container or content element not found');
    return;
  }

  var touches = {
    startY: 0,
    current: 0,
    startTime: 0
  };

  $container.addEventListener('touchstart', function (event) {
    // 起点的Y值
    touches.startY = event.targetTouches[0].pageY;
    // 起点距顶部距离
    touches.current = $content.scrollTop;
    // 开始的毫秒数
    touches.startTime = Date.now();
  });

  $container.addEventListener('touchmove', function (event) {
    // 跟手滚动
    $content.scrollTop = (touches.startY - event.targetTouches[0].pageY) + touches.current;
  });

  $container.addEventListener('touchend', function (event) {
    // 手指离开后，模拟缓动
    var endTime = Date.now();
    var endPos = event.changedTouches[0].pageY;
    var ratio = (endPos - touches.startY) / (endTime - touches.startTime);
    var slowmoving = ratio * 180;
    var curPos = $content.scrollTop;

    if (Math.abs(ratio) > 0.5) {
      animation(400, function (progress) {
        $content.scrollTop = curPos - slowmoving * progress;
      });
    }
  });
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    animation: animation,
    initTouchScroll: initTouchScroll
  };
}
