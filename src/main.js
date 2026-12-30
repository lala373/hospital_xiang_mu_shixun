import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import ElementUI from 'element-ui'
import Axios from 'axios'
import 'element-ui/lib/theme-chalk/index.css'
import './styles/theme.css'
import { getHomePath } from './utils'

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
    const loginUser = (() => {
      try {
        return JSON.parse(sessionStorage.getItem('loginUser') || '{}')
      } catch (e) {
        return {}
      }
    })()
    if (to.path === '/' || to.path === '/login') {
      next({ path: getHomePath(loginUser.dept_type) })
    } else if (to.meta && to.meta.rootOnly && loginUser.dept_type !== 'root') {
      next({ path: getHomePath(loginUser.dept_type) })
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