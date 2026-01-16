/**
 * Countdown 倒计时组件
 */

const WCountdown = {
  name: 'WCountdown',
  props: {
    value: { type: [Number, Date, String], required: true },
    format: { type: String, default: 'HH:mm:ss' },
    autoStart: { type: Boolean, default: true },
    millisecond: Boolean
  },
  data() {
    return { timeLeft: 0, timer: null, running: false };
  },
  computed: {
    formattedTime() {
      let ms = this.timeLeft;
      const days = Math.floor(ms / (1000 * 60 * 60 * 24));
      ms %= 1000 * 60 * 60 * 24;
      const hours = Math.floor(ms / (1000 * 60 * 60));
      ms %= 1000 * 60 * 60;
      const minutes = Math.floor(ms / (1000 * 60));
      ms %= 1000 * 60;
      const seconds = Math.floor(ms / 1000);
      const milliseconds = ms % 1000;

      return this.format
        .replace('DD', String(days).padStart(2, '0'))
        .replace('D', days)
        .replace('HH', String(hours).padStart(2, '0'))
        .replace('H', hours)
        .replace('mm', String(minutes).padStart(2, '0'))
        .replace('m', minutes)
        .replace('ss', String(seconds).padStart(2, '0'))
        .replace('s', seconds)
        .replace('SSS', String(milliseconds).padStart(3, '0'))
        .replace('S', milliseconds);
    },
    timeData() {
      let ms = this.timeLeft;
      const days = Math.floor(ms / (1000 * 60 * 60 * 24));
      ms %= 1000 * 60 * 60 * 24;
      const hours = Math.floor(ms / (1000 * 60 * 60));
      ms %= 1000 * 60 * 60;
      const minutes = Math.floor(ms / (1000 * 60));
      ms %= 1000 * 60;
      const seconds = Math.floor(ms / 1000);
      const milliseconds = ms % 1000;
      return { days, hours, minutes, seconds, milliseconds };
    }
  },
  watch: {
    value: { immediate: true, handler() { this.reset(); } }
  },
  mounted() {
    if (this.autoStart) this.start();
  },
  beforeDestroy() { this.pause(); },
  methods: {
    getRemainTime() {
      if (typeof this.value === 'number') return this.value;
      const target = new Date(this.value).getTime();
      return Math.max(0, target - Date.now());
    },
    start() {
      if (this.running) return;
      this.running = true;
      this.tick();
    },
    tick() {
      const interval = this.millisecond ? 10 : 1000;
      this.timer = setInterval(() => {
        this.timeLeft = Math.max(0, this.timeLeft - interval);
        this.$emit('change', this.timeData);
        if (this.timeLeft <= 0) {
          this.pause();
          this.$emit('finish');
        }
      }, interval);
    },
    pause() {
      this.running = false;
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
    },
    reset() {
      this.pause();
      this.timeLeft = this.getRemainTime();
      if (this.autoStart) this.start();
    }
  },
  render(h) {
    if (this.$scopedSlots.default) {
      return this.$scopedSlots.default(this.timeData);
    }
    return h('span', { class: 'w-countdown' }, this.formattedTime);
  }
};

WCountdown.install = function(Vue) { Vue.component(WCountdown.name, WCountdown); };
export default WCountdown;
