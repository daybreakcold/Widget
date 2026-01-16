/**
 * Editor 富文本编辑器
 */

const WEditor = {
  name: 'WEditor',
  props: {
    value: String,
    placeholder: { type: String, default: '请输入内容...' },
    disabled: Boolean,
    readonly: Boolean,
    height: { type: [String, Number], default: 300 },
    toolbar: {
      type: Array,
      default: () => ['bold', 'italic', 'underline', 'strikethrough', '|', 'heading', 'quote', '|',
        'unorderedList', 'orderedList', '|', 'link', 'image', '|', 'undo', 'redo']
    }
  },
  data() {
    return { content: this.value || '' };
  },
  computed: {
    heightValue() {
      return typeof this.height === 'number' ? this.height + 'px' : this.height;
    },
    toolbarButtons() {
      const buttons = {
        bold: { icon: 'B', title: '加粗', command: 'bold' },
        italic: { icon: 'I', title: '斜体', command: 'italic' },
        underline: { icon: 'U', title: '下划线', command: 'underline' },
        strikethrough: { icon: 'S', title: '删除线', command: 'strikeThrough' },
        heading: { icon: 'H', title: '标题', command: 'formatBlock', value: 'h2' },
        quote: { icon: '"', title: '引用', command: 'formatBlock', value: 'blockquote' },
        unorderedList: { icon: '•', title: '无序列表', command: 'insertUnorderedList' },
        orderedList: { icon: '1.', title: '有序列表', command: 'insertOrderedList' },
        link: { icon: '🔗', title: '链接', command: 'createLink' },
        image: { icon: '🖼', title: '图片', command: 'insertImage' },
        undo: { icon: '↩', title: '撤销', command: 'undo' },
        redo: { icon: '↪', title: '重做', command: 'redo' }
      };
      return this.toolbar.map(item => item === '|' ? { divider: true } : buttons[item]).filter(Boolean);
    }
  },
  watch: {
    value(val) {
      if (val !== this.content) {
        this.content = val;
        if (this.$refs.content) {
          this.$refs.content.innerHTML = val;
        }
      }
    }
  },
  mounted() {
    if (this.$refs.content) {
      this.$refs.content.innerHTML = this.content;
    }
  },
  methods: {
    execCommand(button) {
      if (this.disabled || this.readonly) return;

      if (button.command === 'createLink') {
        const url = prompt('请输入链接地址:');
        if (url) document.execCommand(button.command, false, url);
      } else if (button.command === 'insertImage') {
        const url = prompt('请输入图片地址:');
        if (url) document.execCommand(button.command, false, url);
      } else if (button.value) {
        document.execCommand(button.command, false, button.value);
      } else {
        document.execCommand(button.command, false, null);
      }

      this.updateContent();
    },
    handleInput() {
      this.updateContent();
    },
    updateContent() {
      const content = this.$refs.content.innerHTML;
      this.content = content;
      this.$emit('input', content);
      this.$emit('change', content);
    },
    focus() {
      this.$refs.content && this.$refs.content.focus();
    },
    getContent() {
      return this.content;
    },
    setContent(html) {
      this.content = html;
      if (this.$refs.content) {
        this.$refs.content.innerHTML = html;
      }
      this.$emit('input', html);
    },
    clear() {
      this.setContent('');
    }
  },
  render(h) {
    const toolbar = h('div', { class: 'w-editor__toolbar' },
      this.toolbarButtons.map((button, index) =>
        button.divider
          ? h('span', { class: 'w-editor__divider', key: index })
          : h('button', {
              class: 'w-editor__btn',
              attrs: { title: button.title, type: 'button' },
              on: { click: () => this.execCommand(button) },
              key: index
            }, button.icon)
      )
    );

    const content = h('div', {
      ref: 'content',
      class: 'w-editor__content',
      style: { minHeight: this.heightValue },
      attrs: {
        contenteditable: !this.disabled && !this.readonly,
        placeholder: this.placeholder
      },
      on: {
        input: this.handleInput,
        blur: () => this.$emit('blur'),
        focus: () => this.$emit('focus')
      }
    });

    return h('div', { class: ['w-editor', { 'is-disabled': this.disabled, 'is-readonly': this.readonly }] }, [toolbar, content]);
  }
};

WEditor.install = function(Vue) { Vue.component(WEditor.name, WEditor); };
export default WEditor;
