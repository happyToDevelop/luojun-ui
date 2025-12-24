<template>
  <div class="quill-box">
    <div ref="quilBox"></div>
    <CounterBox
      v-if="isUseCounter"
      :prefix="prefix"
      :suffix="suffix"
      :type="type"
      :count="count"
      :limitCount="limitCount"
    />
  </div>
</template>

<script setup>
import {
  ref,
  nextTick,
  onMounted,
  defineProps,
  useAttrs,
  computed,
  defineEmits,
  watch,
  onBeforeMount,
} from "vue";
import Quill from "quill";
import CounterBox from "./component/Counter.vue";
import Counter from "./module/count.js";

// 阻止自动继承属性
defineOptions({
  inheritAttrs: false,
  name: "LjVueQuill",
});

//refs
const quilBox = ref(null);
const quillCount = ref(null);
let quill = null;
let internalModel = "";
let options = {};
const customStyle = ref({});
const count = ref(0);
// const limitCount = ref(1);

//props
const props = defineProps({
  content: {
    type: String,
    default: "",
  },
  enable: {
    type: Boolean,
    default: true,
  },
  readOnly: {
    //只读
    type: Boolean,
    default: false,
  },
  options: {
    type: Object,
    default: ()=>({}),
  },
  contentType: {
    type: String,
    default: "text",
    validator: (value) => {
      return ["delta", "html", "text"].includes(value);
    },
  },
  isUseCounter: {
    type: Boolean,
    default: false,
  },
  customCounterFunc: {
    type: Function,
  },
  prefix: {
    type: String,
    default: "",
  },
  suffix: {
    type: String,
    default: "",
  },
  type: {
    type: String,
    default: "sum",
    validator: (value) => {
      return ["sum", "limit"].includes(value);
    },
  },
  limitCount: {
    type: Number,
    default: 0,
  }
  // insertTemplateList:{ //使用插入功能  列表
  //   type:Array,
  //   default:()=>([])
  // },
  // // insertTemplate:{ //是否使用插入功能
  // //   type:Function,
  // //   default:null
  // // },
  // replaceTemplate:{//是否使用替换功能
  //   type:Object,
  //   default:()=>({})
  // }
});

const emit = defineEmits(["update:content", "textChange"]);

//data

//methods

//获取options
const composeOptions = () => {
  const clientOptions = {};

  // 如果设置了 readOnly 属性，则优先使用它，忽略 enable 和 options.readOnly
  if (!props.readOnly) {
    // 只有在 readOnly 为 false 时，才考虑 options.readOnly
    if (props.options?.readOnly) {
      clientOptions.readOnly = props.options.readOnly;
    }
  }

  if (props.isUseCounter) {
    let module = {
      counter: {
        count: count,
        limit: props.limitCount,
        type: props.type,
        contentType: props.contentType,
      },
    };
    clientOptions.modules = Object.assign({}, clientOptions.modules, module);
  }

  if (props.modules) {
    const modules = (() => {
      const modulesOption = {};
      if (Array.isArray(props.modules)) {
        for (const module of props.modules) {
          modulesOption[module.name] = module.options ?? {};
        }
      } else {
        modulesOption[props.modules.name] = props.modules.options ?? {};
      }
      return modulesOption;
    })();

    clientOptions.modules = Object.assign({}, clientOptions.modules, modules);
  }
  // else{
  //   if(props.options.readOnly){
  //     clientOptions.readOnly = false;·
  //   }
  // }

  if (props.options?.placeholder)
    clientOptions.placeholder = props.options.placeholder;

  return Object.assign({}, props.options, clientOptions);
};

// 注册module
const registerModule = (moduleName, module) => {
  if (Quill?.imports && moduleName in Quill.imports) {
    return;
  }
  Quill.register(moduleName, module);
};

const getSelection = () => {
  return quill.getSelection();
};

const getText = (index, length) => {
  return quill?.getText(index, length) ?? "";
};

const setText = (text, source = "api") => {
  quill?.setText(text, source);
};

const getHTML = () => {
  return quill?.root.innerHTML ?? "";
};

const setHTML = (html) => {
  if (quill) quill.root.innerHTML = html;
};

const getEditor = () => {
  return editor.value;
};

const getQuill = () => {
  if (quill) return quill;
};

const insertEmbed = (index, type, value, source = "api") => {
  quill.insertEmbed(index, type, value, source);
};

const updateContents = (content, source = "silent") => {
  quill.updateContents(content, source);
};

const maybeClone = (delta) => {
  return typeof delta === "object" && delta ? delta.slice() : delta;
};

//设置内容
const setContents = (content, source = "api") => {
  const normalizedContent = !content
    ? props.contentType === "delta"
      ? new Delta()
      : ""
    : content;
  if (props.contentType === "html") {
    setHTML(normalizedContent);
  } else if (props.contentType === "text") {
    setText(normalizedContent, source);
  } else {
    quill?.setContents(normalizedContent, source);
  }
  internalModel = maybeClone(normalizedContent);
};

//获取内容
const getContents = (index, length) => {
  if (props.contentType === "html") {
    return getHTML();
  } else if (props.contentType === "text") {
    return getText(index, length);
  }
  return quill?.getContents(index, length);
};

const deltaHasValuesOtherThanRetain = (delta) => {
  return Object.values(delta.ops).some(
    (v) => !v.retain || Object.keys(v).length !== 1
  );
};

const internalModelEquals = (against) => {
  if (typeof internalModel === typeof against) {
    if (against === internalModel) {
      return true;
    }
    // Ref/Proxy does not support instanceof, so do a loose check
    if (
      typeof against === "object" &&
      against &&
      typeof internalModel === "object" &&
      internalModel
    ) {
      return !deltaHasValuesOtherThanRetain(internalModel.diff(against));
    }
  }
  return false;
};

const focus = () => {
  quill?.focus();
};

//重新加载
const reinit = async () => {
  await nextTick();
  initialize();
};

//事件
const handleTextChange = (delta, oldContents, source) => {
  debugger;
  internalModel = maybeClone(getContents());
  // Update v-model:content when text changes
  if (!internalModelEquals(props.content)) {
    emit("update:content", internalModel);
  }
  emit("textChange", { delta, oldContents, source });
};


const initQuill = async () => {
  if (!quilBox.value) return;
  options = composeOptions();

  //引入三方模块
  if (props.modules) {
    if (Array.isArray(props.modules)) {
      for (const module of props.modules) {
        registerModule(`modules/${module.name}`, module.module);
      }
    } else {
      registerModule(`modules/${props.modules.name}`, props.modules.module);
    }
  }

  //内置计数模块
  if (props.isUseCounter) {
    if (
      props.customCounterFunc &&
      typeof props.customCounterFunc == "function"
    ) {
      registerModule(`modules/counter`, props.customCounterFunc);
    } else {
      registerModule(`modules/counter`, Counter);
    }
  }

  // let { options } = attrs;

  //处理quill 默认参数
  // let quillOptions = options && Object.prototype.toString.call(options) === '[object Object]' ? options : {};

  quill = new Quill(quilBox.value, options);

  //初始化enable - 如果设置了 readOnly 为 true，则强制 enable 为 false
  if (!props.readOnly) {
    quill.enable(props.enable);
  }

  // options
  quill.setText(props.content);

  quill.on("text-change", handleTextChange);

  // 监听字数限制事件
  if (props.isUseCounter && props.type === "limit") {
    quill.on("limit-reached", (data) => {
      setContents(data.text, "silent");
    });
  }

  await nextTick();

  //初始化
  // console.log(quill.getSelection());
  // let selection = quill.getSelection();
  // quill.insertEmbed(0, 'image', 'https://quilljs.com/images/cloud.png');

  // quill.insertEmbed(0, 'customHtml', `
  //         <div class="app_card_header" style="color:red">
  //             自定义面板标题
  //         </div>
  //         <div class="app_card_content">
  //             自定义面板内容
  //         </div>
  //         <div class="app_card_footer">
  //             footer
  //         </div>
  //     `);

  setReadOnly(props.readOnly);
};

// 智能拦截编辑操作，但保留复制功能
const preventEdit = (e) => {
  // 允许复制相关的快捷键
  if (e.ctrlKey || e.metaKey) {
    if (e.key === "c" || e.key === "C") {
      // 允许 Ctrl+C
      return true;
    }
    if (e.key === "a" || e.key === "A") {
      // 允许 Ctrl+A
      return true;
    }
    if (e.key === "v" || e.key === "V") {
      // 阻止 Ctrl+V (粘贴)
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }

  // 阻止其他所有编辑操作
  e.preventDefault();
  e.stopPropagation();
  return false;
};

const stopAndPrevent = (e) => {
  e.preventDefault();
  e.stopPropagation();
};

const setReadOnly = (bool) => {
  if (bool) {
    // 阻止键盘输入，但保留复制快捷键
    quill.root.addEventListener("keydown", preventEdit);

    // // 阻止粘贴
    quill.root.addEventListener("paste", stopAndPrevent);

    // 阻止拖拽
    quill.root.addEventListener("drop", stopAndPrevent);

    // 阻止剪切
    quill.root.addEventListener("cut", stopAndPrevent);

    quilBox.value.querySelectorAll(".ql-editor p").forEach((item) => {
      item.setAttribute("contentEditable", "false");
    });

    // 新增：阻止中文输入法
    quill.root.addEventListener("compositionstart", stopAndPrevent);

    quill.root.addEventListener("compositionupdate", stopAndPrevent);

    quill.root.addEventListener("compositionend", stopAndPrevent);

    //新增：阻止 input 事件
    quill.root.addEventListener("input", stopAndPrevent);

    // 新增：阻止 beforeinput 事件
    quill.root.addEventListener("beforeinput", stopAndPrevent);
  } else {
    // 阻止键盘输入，但保留复制快捷键
    quill.root.removeEventListener("keydown", preventEdit);

    // // 阻止粘贴
    quill.root.removeEventListener("paste", stopAndPrevent);

    // 阻止拖拽
    quill.root.removeEventListener("drop", stopAndPrevent);

    // 阻止剪切
    quill.root.removeEventListener("cut", stopAndPrevent);

    quilBox.value.querySelectorAll(".ql-editor p").forEach((item) => {
      item.removeAttribute("contentEditable");
    });

    // 新增：阻止中文输入法
    quill.root.removeEventListener("compositionstart", stopAndPrevent);

    quill.root.removeEventListener("compositionupdate", stopAndPrevent);

    quill.root.removeEventListener("compositionend", stopAndPrevent);

    //新增：阻止 input 事件
    quill.root.removeEventListener("input", stopAndPrevent);

    // 新增：阻止 beforeinput 事件
    quill.root.removeEventListener("beforeinput", stopAndPrevent);
  }
};

// function registerParch() {
//   debugger;
//   if(props.insertTemplate  && props.insertTemplate.customCreate){
//     insertFunc(Quill,props.insertTemplate);
//   }

//   if(props.replaceTemplate && !props.replaceTemplate.customCreate){

//   }
// }

//life
onBeforeMount(() => {
  quill = null;
});

onMounted(async () => {

  //自定义parch
  // registerParch();

  initQuill();
});

//watchs
//是否只读，自定义方法改变是否只读
watch(
  () => props.readOnly,
  (newValue) => {
    if (quill) setReadOnly(newValue);
  }
);

//是否只读
watch(
  () => props.enable,
  (newValue) => {
    if (quill) {
      // 如果设置了 readOnly 为 true，则忽略 enable 属性
      if (props.readOnly) {
        quill.enable(false);
      } else {
        quill.enable(newValue);
      }
    }
  }
);

//content 发生改变时，重新渲染
watch(
  () => props.content,
  (newContent) => {
    if (!quill) return;

    // Restore the selection and cursor position after updating the content
    const selection = quill.getSelection();
    if (selection) {
      nextTick(() => quill?.setSelection(selection));
    }
    setContents(newContent, "silent");
  },
  { deep: true }
);

//暴露方法给父组件使用
defineExpose({
  getText,
  getHTML,
  getEditor,
  getQuill,
  updateContents,
  reinit,
  focus,
  getSelection,
  insertEmbed,
});
</script>
<style lang="less" scoped>
.quill-box {
  position: relative;
}
</style>
