<script setup>
defineProps({
  type: {
    type: String,
    default: 'default'
  },
  size: {
    type: String,
    default: 'medium'
  },
  disabled: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <button 
    class="lj-button"
    :class="[
      `lj-button--${type}`,
      `lj-button--${size}`,
      { 'lj-button--disabled': disabled }
    ]"
    :disabled="disabled"
  >
    <slot></slot>
  </button>
</template>

<style scoped>
.lj-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.lj-button--default {
  background-color: #409eff;
  color: #fff;
}

.lj-button--primary {
  background-color: #67c23a;
  color: #fff;
}

.lj-button--danger {
  background-color: #f56c6c;
  color: #fff;
}

.lj-button--small {
  padding: 4px 8px;
  font-size: 12px;
}

.lj-button--medium {
  padding: 8px 16px;
  font-size: 14px;
}

.lj-button--large {
  padding: 12px 24px;
  font-size: 16px;
}

.lj-button--disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>