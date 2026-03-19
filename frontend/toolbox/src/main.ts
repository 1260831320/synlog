import { createApp } from 'vue'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'
import { pinia } from './stores'
import './styles/index.css'
import { initializeMotionPreferences, revealDirective } from './utils/reveal'

initializeMotionPreferences()

const app = createApp(App)

app.use(pinia)
app.use(router)
app.use(ElementPlus)
app.directive('reveal', revealDirective)

app.mount('#app')
