// Vue 3 入口文件
import { createSSRApp } from 'vue'
import App from './App.vue'

// 引入 Pinia 状态管理
import { createPinia } from 'pinia'

// Vue 3 创建应用实例
export function createApp() {
    const app = createSSRApp(App)

    // 创建 Pinia 实例
    const pinia = createPinia()
    app.use(pinia)

    return {
        app
    }
}