import { nextTick } from "vue";

function Counter(quill, options) {
  // options.count.value = 10;
  // const container = options.el;
  
  // 字数限制功能
  /*const enforceLimit = (text) => {
    if (options.type === 'limit' && options.limit > 0) {
      const currentLength = text.length;
      
      if (currentLength > options.limit) {
        // 超出限制，阻止输入
        const delta = quill.getContents();
        const lastOp = delta.ops[delta.ops.length - 1];
        
        if (lastOp && lastOp.insert) {
          // 计算需要截断的字符数
          const excess = currentLength - options.limit;
          const newText = text.slice(0, options.limit);
          
          // 重新设置内容到限制长度
          quill.setText(newText);
          
          // 触发超出限制的事件
          quill.emit('limit-exceeded', {
            current: currentLength,
            limit: options.limit,
            excess: excess
          });
        }
      }
    }
  };*/

  quill.on("text-change", async (delta, oldContents, source) => {
    // 只移除换行符，保留空格
    const text = quill.getText().replace(/\n/g, '');
    if(options.type == 'sum'){
      options.count.value = text.length;
    } else if(options.type == 'limit'){
      if(options.limit > text.length){
        options.count.value = text.length
      }else{
        // options.count.value = text.length
        const selection = quill.getSelection();

        let normalizedContent = text.slice(0,options.limit);
        
        if (options.contentType === 'html') {
          quill.root.innerHTML = normalizedContent
        } else if (options.contentType === 'text') {
          quill?.setText(normalizedContent, 'silent');
        }
        if(selection) {
          // debugger;
          nextTick(() => {
            //恢复光标后再修改
            quill?.setSelection(selection);
            options.count.value = options.limit
          });
        }
      }
      // enforceLimit(text);
    }
  });

  // 监听键盘输入，在输入前检查限制
  /*quill.on('text-change', (delta, oldContents, source) => {
    if (source === 'user' && options.type === 'limit' && options.limit > 0) {
      const text = quill.getText().replace(/\n/g, '');
      
      if (text.length >= options.limit) {
        // 如果已达到限制，阻止新的输入
        const selection = quill.getSelection();
        if (selection && selection.length > 0) {
          // 有选中文本时允许替换
          return;
        }
        
        // 没有选中文本时阻止输入
        quill.emit('limit-reached', {
          current: text.length,
          limit: options.limit
        });
      }
    }
  });*/
}

export default Counter