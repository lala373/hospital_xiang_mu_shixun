<template>
  <div id="app">

    <!-- 登录页面 -->
    <form
      v-if="!user"
      class="login"
      @submit.prevent="login"
    >
      <h2>云医院 · 员工登录</h2>

      <el-input
        v-model.trim="username"
        placeholder="员工姓名"
        autocomplete="username"
      />

      <el-input
        v-model="password"
        type="password"
        placeholder="密码"
        autocomplete="current-password"
        show-password
      />

      <el-button
        type="primary"
        native-type="submit"
        :loading="busy"
      >
        登录
      </el-button>
    </form>

    <!-- 登录成功后的系统首页 -->
    <el-container v-else>

      <!-- 顶部导航栏 -->
      <el-header>
        云医院 HIS · {{ user.realname }}

        <el-button type="text" @click="logout">
          退出登录
        </el-button>
      </el-header>

      <el-container>

        <!-- 左侧菜单 -->
        <el-aside width="220px">

          <el-menu
            :default-openeds="menus.length === 1 ? [menus[0].type] : []"
          >

            <!-- 一级菜单 -->
            <el-submenu
              v-for="group in menus"
              :key="group.type"
              :index="group.type"
            >

              <template slot="title">
                {{ group.name }}
              </template>

              <!-- 二级菜单 -->
              <el-menu-item
                v-for="item in group.items"
                :key="item"
                :index="group.type + '/' + item"
                @click="page = group.name + ' / ' + item"
              >
                {{ item }}
              </el-menu-item>

            </el-submenu>

          </el-menu>

        </el-aside>

        <!-- 右侧业务内容 -->
        <el-main>

          <!-- 检查申请查看页面 -->
          <CheckApply
            v-if="page === '检查管理 / 检查申请查看'"
          />

          <!-- 其他尚未开发的页面 -->
          <template v-else>

            <h3>{{ page || '请选择左侧菜单' }}</h3>

            <p v-if="page">
              该页面尚未接入业务接口。
            </p>

          </template>

        </el-main>

      </el-container>
    </el-container>

  </div>
</template>

<script>
import axios from 'axios'
import { menusFor } from './config/menus'
import CheckApply from './views/check/CheckApply.vue'

// 刷新页面时恢复登录信息
function restoreUser() {
  try {
    if (sessionStorage.getItem('Flag') !== 'isLogin') {
      return null
    }

    const user = JSON.parse(
      sessionStorage.getItem('loginUser')
    )

    return menusFor(user).length ? user : null
  } catch {
    return null
  }
}

export default {
  name: 'App',

  components: {
    CheckApply
  },
  data() {
    return {
      username: '',
      password: '',
      busy: false,
      user: restoreUser(),
      page: ''
    }
  },

  computed: {

    // 根据当前用户动态生成菜单
    menus() {
      return menusFor(this.user)
    }

  },

  methods: {

    // 登录方法
    async login() {

      // 防止重复点击
      if (this.busy) return

      // 判断账号密码是否为空
      if (!this.username || !this.password) {
        return this.$message.warning('请输入账号和密码')
      }

      this.busy = true

      try {

        // 登录服务地址
        const base = process.env.VUE_APP_AUTH_URL ||
          'http://localhost:8091'

        // 构造表单参数
        const body = new URLSearchParams({
          username: this.username,
          password: this.password
        })

        // 调用后端登录接口
        const { data } = await axios.post(
          base + '/login',
          body,
          { timeout: 8000 }
        )

        // 判断后端返回格式
        if (!Array.isArray(data)) {
          return this.$message.error('登录接口返回格式异常')
        }

        // 账号或密码错误
        if (!data.length) {
          return this.$message.error('账号或密码错误')
        }

        if (data.length !== 1) {
          return this.$message.error('匹配到多个员工，请核对账号')
        }

        // 获取登录员工信息
        const user = data[0]

        // 判断该员工是否有对应岗位
        if (!menusFor(user).length) {
          return this.$message.error('该员工未配置有效岗位')
        }

        // 保存登录信息
        sessionStorage.setItem(
          'loginUser',
          JSON.stringify(user)
        )

        sessionStorage.setItem('Flag', 'isLogin')

        // 显示系统首页
        this.user = user

      } catch {
        this.$message.error(
          '登录失败，请检查登录服务和浏览器存储设置'
        )
      } finally {

        // 恢复按钮状态并清空密码
        this.busy = false
        this.password = ''
      }
    },

    // 退出登录
    logout() {

      sessionStorage.removeItem('loginUser')
      sessionStorage.removeItem('Flag')

      this.user = null
      this.username = ''
      this.page = ''
    }

  }
}
</script>

<style scoped>
#app {
  color: #253950;
  font-family: "Microsoft YaHei", sans-serif;
}

/* 登录框 */
.login {
  max-width: 340px;
  margin: 12vh auto;
  padding: 28px;
  box-shadow: 0 4px 24px #dce6ef;
}

.login > * {
  width: 100%;
  margin-bottom: 16px;
}

/* 顶部导航栏 */
.el-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ecf5ff;
}
</style>