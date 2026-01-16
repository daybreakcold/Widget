/**
 * Upload 上传组件
 */

const WUpload = {
  name: 'WUpload',

  props: {
    action: {
      type: String,
      required: true
    },
    headers: Object,
    data: Object,
    name: {
      type: String,
      default: 'file'
    },
    withCredentials: Boolean,
    multiple: Boolean,
    accept: String,
    drag: Boolean,
    disabled: Boolean,
    limit: Number,
    fileList: {
      type: Array,
      default: () => []
    },
    listType: {
      type: String,
      default: 'text',
      validator: v => ['text', 'picture', 'picture-card'].includes(v)
    },
    autoUpload: {
      type: Boolean,
      default: true
    },
    showFileList: {
      type: Boolean,
      default: true
    },
    beforeUpload: Function,
    beforeRemove: Function,
    onPreview: Function,
    onRemove: Function,
    onSuccess: Function,
    onError: Function,
    onProgress: Function,
    onChange: Function,
    onExceed: Function,
    httpRequest: Function
  },

  data() {
    return {
      uploadFiles: [],
      dragover: false,
      tempIndex: 1
    };
  },

  watch: {
    fileList: {
      immediate: true,
      handler(list) {
        this.uploadFiles = list.map(item => ({
          ...item,
          uid: item.uid || Date.now() + this.tempIndex++,
          status: item.status || 'success'
        }));
      }
    }
  },

  methods: {
    handleClick() {
      if (this.disabled) return;
      this.$refs.input.click();
    },

    handleChange(event) {
      const files = event.target.files;
      if (!files) return;
      this.uploadFiles(files);
      this.$refs.input.value = null;
    },

    uploadFiles(files) {
      if (this.limit && this.uploadFiles.length + files.length > this.limit) {
        this.onExceed && this.onExceed(files, this.uploadFiles);
        return;
      }

      let postFiles = Array.from(files);
      if (!this.multiple) {
        postFiles = postFiles.slice(0, 1);
      }

      if (postFiles.length === 0) return;

      postFiles.forEach(rawFile => {
        this.handleStart(rawFile);
        if (this.autoUpload) {
          this.upload(rawFile);
        }
      });
    },

    handleStart(rawFile) {
      rawFile.uid = Date.now() + this.tempIndex++;
      const file = {
        status: 'ready',
        name: rawFile.name,
        size: rawFile.size,
        percentage: 0,
        uid: rawFile.uid,
        raw: rawFile
      };

      if (this.listType === 'picture-card' || this.listType === 'picture') {
        try {
          file.url = URL.createObjectURL(rawFile);
        } catch (err) {
          console.error(err);
        }
      }

      this.uploadFiles.push(file);
      this.onChange && this.onChange(file, this.uploadFiles);
    },

    async upload(rawFile) {
      if (this.beforeUpload) {
        const before = this.beforeUpload(rawFile);
        if (before === false) {
          this.abort(rawFile);
          return;
        }
        if (before instanceof Promise) {
          try {
            await before;
          } catch {
            this.abort(rawFile);
            return;
          }
        }
      }

      this.post(rawFile);
    },

    post(rawFile) {
      const file = this.getFile(rawFile);
      if (!file) return;

      file.status = 'uploading';

      const formData = new FormData();
      formData.append(this.name, rawFile);

      if (this.data) {
        Object.keys(this.data).forEach(key => {
          formData.append(key, this.data[key]);
        });
      }

      const xhr = new XMLHttpRequest();
      file.xhr = xhr;

      xhr.upload.onprogress = event => {
        if (event.lengthComputable) {
          file.percentage = Math.round((event.loaded / event.total) * 100);
          this.onProgress && this.onProgress(event, file, this.uploadFiles);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          file.status = 'success';
          file.response = JSON.parse(xhr.responseText);
          this.onSuccess && this.onSuccess(file.response, file, this.uploadFiles);
          this.onChange && this.onChange(file, this.uploadFiles);
        } else {
          file.status = 'fail';
          this.onError && this.onError(new Error(xhr.statusText), file, this.uploadFiles);
        }
      };

      xhr.onerror = () => {
        file.status = 'fail';
        this.onError && this.onError(new Error('Network Error'), file, this.uploadFiles);
      };

      xhr.open('POST', this.action, true);

      if (this.withCredentials) {
        xhr.withCredentials = true;
      }

      if (this.headers) {
        Object.keys(this.headers).forEach(key => {
          xhr.setRequestHeader(key, this.headers[key]);
        });
      }

      xhr.send(formData);
    },

    getFile(rawFile) {
      return this.uploadFiles.find(file => file.uid === rawFile.uid);
    },

    abort(rawFile) {
      const file = this.getFile(rawFile);
      if (file && file.xhr) {
        file.xhr.abort();
      }
      this.uploadFiles = this.uploadFiles.filter(f => f.uid !== rawFile.uid);
    },

    handleRemove(file) {
      const doRemove = () => {
        this.abort(file.raw);
        this.uploadFiles = this.uploadFiles.filter(f => f.uid !== file.uid);
        this.onRemove && this.onRemove(file, this.uploadFiles);
      };

      if (this.beforeRemove) {
        const before = this.beforeRemove(file, this.uploadFiles);
        if (before instanceof Promise) {
          before.then(() => doRemove()).catch(() => {});
        } else if (before !== false) {
          doRemove();
        }
      } else {
        doRemove();
      }
    },

    handlePreview(file) {
      this.onPreview && this.onPreview(file);
    },

    clearFiles() {
      this.uploadFiles = [];
    },

    submit() {
      this.uploadFiles
        .filter(file => file.status === 'ready')
        .forEach(file => this.upload(file.raw));
    },

    handleDragOver(event) {
      if (this.disabled) return;
      event.preventDefault();
      this.dragover = true;
    },

    handleDragLeave() {
      this.dragover = false;
    },

    handleDrop(event) {
      if (this.disabled) return;
      event.preventDefault();
      this.dragover = false;
      this.uploadFiles(event.dataTransfer.files);
    }
  },

  render(h) {
    const uploadList = this.showFileList ? h('ul', {
      class: ['w-upload__list', `w-upload__list--${this.listType}`]
    }, this.uploadFiles.map(file =>
      h('li', {
        key: file.uid,
        class: ['w-upload__item', `is-${file.status}`]
      }, [
        this.listType !== 'text' && file.url ? h('img', {
          class: 'w-upload__thumbnail',
          attrs: { src: file.url }
        }) : null,
        h('span', { class: 'w-upload__item-name' }, file.name),
        file.status === 'uploading' ? h('div', {
          class: 'w-upload__progress'
        }, [
          h('div', {
            class: 'w-upload__progress-bar',
            style: { width: `${file.percentage}%` }
          })
        ]) : null,
        h('span', {
          class: 'w-upload__item-actions'
        }, [
          h('span', {
            class: 'w-upload__item-preview',
            on: { click: () => this.handlePreview(file) }
          }, '👁'),
          h('span', {
            class: 'w-upload__item-delete',
            on: { click: () => this.handleRemove(file) }
          }, '×')
        ])
      ])
    )) : null;

    const trigger = this.drag ? h('div', {
      class: ['w-upload__dragger', { 'is-dragover': this.dragover }],
      on: {
        dragover: this.handleDragOver,
        dragleave: this.handleDragLeave,
        drop: this.handleDrop,
        click: this.handleClick
      }
    }, this.$slots.default || [
      h('div', { class: 'w-upload__icon' }, '📁'),
      h('div', { class: 'w-upload__text' }, [
        '将文件拖到此处，或',
        h('em', '点击上传')
      ])
    ]) : h('div', {
      class: 'w-upload__trigger',
      on: { click: this.handleClick }
    }, this.$slots.default);

    return h('div', {
      class: ['w-upload', `w-upload--${this.listType}`, { 'is-disabled': this.disabled }]
    }, [
      trigger,
      h('input', {
        ref: 'input',
        class: 'w-upload__input',
        attrs: {
          type: 'file',
          accept: this.accept,
          multiple: this.multiple
        },
        on: { change: this.handleChange }
      }),
      this.$slots.tip ? h('div', { class: 'w-upload__tip' }, this.$slots.tip) : null,
      uploadList
    ]);
  }
};

WUpload.install = function(Vue) {
  Vue.component(WUpload.name, WUpload);
};

export default WUpload;
