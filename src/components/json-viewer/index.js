/**
 * JsonViewer JSON查看器组件
 */

const WJsonViewer = {
  name: 'WJsonViewer',
  props: {
    value: { type: [Object, Array, String, Number, Boolean, null], default: null },
    expandDepth: { type: Number, default: 2 },
    copyable: { type: Boolean, default: true },
    theme: { type: String, default: 'light' },
    rootKey: { type: String, default: 'root' },
    showLength: { type: Boolean, default: true }
  },
  data() {
    return { expandedKeys: new Set() };
  },
  mounted() {
    this.initExpanded(this.value, this.rootKey, 0);
  },
  methods: {
    initExpanded(data, path, depth) {
      if (depth < this.expandDepth && (typeof data === 'object' && data !== null)) {
        this.expandedKeys.add(path);
        if (Array.isArray(data)) {
          data.forEach((item, index) => this.initExpanded(item, `${path}[${index}]`, depth + 1));
        } else {
          Object.keys(data).forEach(key => this.initExpanded(data[key], `${path}.${key}`, depth + 1));
        }
      }
    },
    toggle(path) {
      if (this.expandedKeys.has(path)) {
        this.expandedKeys.delete(path);
      } else {
        this.expandedKeys.add(path);
      }
      this.$forceUpdate();
    },
    isExpanded(path) {
      return this.expandedKeys.has(path);
    },
    copy() {
      const text = JSON.stringify(this.value, null, 2);
      navigator.clipboard.writeText(text).then(() => {
        this.$emit('copied', text);
      });
    },
    getType(value) {
      if (value === null) return 'null';
      if (Array.isArray(value)) return 'array';
      return typeof value;
    },
    renderValue(h, value, path, depth = 0) {
      const type = this.getType(value);

      if (type === 'object' || type === 'array') {
        const isExpanded = this.isExpanded(path);
        const isArray = type === 'array';
        const bracket = isArray ? ['[', ']'] : ['{', '}'];
        const length = isArray ? value.length : Object.keys(value).length;
        const lengthText = this.showLength ? h('span', { class: 'w-json-viewer__length' }, `// ${length} items`) : null;

        if (!isExpanded) {
          return h('span', { class: 'w-json-viewer__collapsed' }, [
            h('span', { class: 'w-json-viewer__toggle', on: { click: () => this.toggle(path) } }, '▶'),
            bracket[0],
            h('span', { class: 'w-json-viewer__ellipsis' }, '...'),
            bracket[1],
            lengthText
          ]);
        }

        const entries = isArray
          ? value.map((v, i) => [i, v])
          : Object.entries(value);

        return h('span', { class: 'w-json-viewer__expanded' }, [
          h('span', { class: 'w-json-viewer__toggle', on: { click: () => this.toggle(path) } }, '▼'),
          bracket[0],
          lengthText,
          h('div', { class: 'w-json-viewer__content', style: { paddingLeft: '20px' } },
            entries.map(([key, val]) => {
              const childPath = isArray ? `${path}[${key}]` : `${path}.${key}`;
              return h('div', { class: 'w-json-viewer__line', key: childPath }, [
                h('span', { class: 'w-json-viewer__key' }, isArray ? key : `"${key}"`),
                ': ',
                this.renderValue(h, val, childPath, depth + 1),
                ','
              ]);
            })
          ),
          bracket[1]
        ]);
      }

      if (type === 'string') {
        return h('span', { class: 'w-json-viewer__string' }, `"${value}"`);
      }
      if (type === 'number') {
        return h('span', { class: 'w-json-viewer__number' }, String(value));
      }
      if (type === 'boolean') {
        return h('span', { class: 'w-json-viewer__boolean' }, String(value));
      }
      if (type === 'null') {
        return h('span', { class: 'w-json-viewer__null' }, 'null');
      }
      return h('span', String(value));
    }
  },
  render(h) {
    const copyBtn = this.copyable ? h('button', {
      class: 'w-json-viewer__copy',
      on: { click: this.copy }
    }, '复制') : null;

    return h('div', { class: ['w-json-viewer', `w-json-viewer--${this.theme}`] }, [
      copyBtn,
      h('div', { class: 'w-json-viewer__wrapper' }, [
        this.renderValue(h, this.value, this.rootKey)
      ])
    ]);
  }
};

WJsonViewer.install = function(Vue) { Vue.component(WJsonViewer.name, WJsonViewer); };
export default WJsonViewer;
