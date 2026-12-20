import '@fontsource-variable/inter'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { loadSession } from './services/session'
import { loadCatalog } from './services/catalog'
import './styles/tokens.css'
import './styles/type.css'
import './styles/base.css'
import './styles/pages.css'

async function start() {
  try {
    await Promise.all([loadSession(), loadCatalog()])
    createApp(App).use(router).mount('#app')
  } catch (error) {
    const root = document.getElementById('app')
    root.className = 'page'
    root.textContent = error.message
    const retry = document.createElement('button')
    retry.className = 'btn'
    retry.textContent = 'Coba lagi'
    retry.onclick = () => location.reload()
    root.append(retry)
  }
}

start()
