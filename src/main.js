import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import ElementUI from 'element-ui'
import Axios from 'axios'
import 'element-ui/lib/theme-chalk/index.css'
import './styles/theme.css'

Vue.config.productionTip = false
Vue.use(ElementUI)
Axios.defaults.headers.post['Content-Type'] = 'application/x-www-form-urlencoded'
Vue.prototype.$http = Axios

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')

router.beforeEach((to, from, next) => {
  const getFlag = sessionStorage.getItem('Flag')
  if (getFlag === 'isLogin') {
    store.state.isLogin = true
    if (to.path === '/' || to.path === '/login') {
      next({ path: '/home' })
    } else {
      next()
    }
  } else {
    if (to.meta && to.meta.isLogin) {
      next({ path: '/login' })
    } else {
      next()
    }
  }
})
router.afterEach(() => {
  window.scrollTo(0, 0)
})