// import LJButton from './components/LJButton.vue'
import ljVueQuill from "./components/lj-vue-quill/index.vue";
const coms = [ljVueQuill]; // 将来如果有其它组件,都可以写到这个数组里

export { ljVueQuill };

export default {
  install(app) {
    coms.forEach((com) => {
      app.component(com.name, com);
    });
    // app.component('lj-vue-quill', ljVueQuill)
  },
};
