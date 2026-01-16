Vue.filter('searchFor', function (value, searchString) {
  if (!searchString) {
    return value;
  }

  searchString = searchString.trim().toLowerCase();

  return value.filter(function (item) {
    // filter 回调应返回 boolean 值
    return item.title.toLowerCase().indexOf(searchString) !== -1;
  });
})


var demo = new Vue({
  el: '#main',
  data: {
    searchString: "",
    articles: [
      {
        "title": "圆通"
      },
      {
        "title": "中通"
      },
      {
        "title": "顺丰"
      },
      {
        "title": "韵达"
      },
      {
        "title": "申通"
      },
      {
        "title": "其它"

      }
    ],
    hide: true
  },
  methods: {
    keyup: function () {
      this.hide = false
      if (this.searchString === '') {
        this.hide = true
      }
    },
    setInputVal: function (event) {
      this.searchString = event.target.innerText;
      this.hide = true
    }
  }
});
