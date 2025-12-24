import LJButton from './components/LJButton.vue'

export {
  LJButton
}

export default {
  install(app) {
    app.component('LJButton', LJButton)
  }
}