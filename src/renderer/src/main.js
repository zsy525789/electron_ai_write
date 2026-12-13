import { createApp } from 'vue'
import App from './App.vue'
import './assets/main.css'

const app = createApp(App)

// 自动聚焦：章节标题就地编辑用
app.directive('focus', {
  mounted(el) {
    el.focus()
    el.select?.()
  }
})

app.mount('#app')
