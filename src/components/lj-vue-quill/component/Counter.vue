<template>
  <div class="l-vue-quill-counter">
    <template v-if="type == 'limit'">
      <span>{{ prefix }}</span>
      <span>{{ count }} / {{ limitCount }}</span>
      <span>{{ suffix }}</span>
    </template>
    <template v-else>
      <span>{{ prefix==''?'总计':prefix }}</span>
      <span>{{ count }}</span>
      <span>{{ suffix==''?'字':suffix }}</span>
    </template>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';

// Refs

// Props
const props = defineProps({
  prefix:{
    type:String,
    default:''
  },
  suffix:{
    type:String,
    default:''
  },
  type:{
    type:String,
    default:''
  },
  count:{
    type:Number,
    default:0
  },
  limitCount:{
    type:Number,
    default:0
  }
})

// Data

// Methods
</script>

<style scoped lang="less">
.l-vue-quill-counter{
  position:absolute;
  right: 8px;
  bottom: 4px;
  color:#86909CFF;
  user-select: none;
}
</style>
