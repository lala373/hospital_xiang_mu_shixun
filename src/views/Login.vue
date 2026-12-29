<template>
  <div class="login-bg">
    <div class="login-shell">
      <section class="login-brand">
        <div class="brand-pill">
          <i class="el-icon-first-aid-kit"></i>
          <span>东软云医院 HIS</span>
        </div>
        <h1 class="brand-headline">智慧门诊<br />全流程协同工作台</h1>
        <p class="brand-desc">连接挂号、诊疗、收费、医技与药房，让每一次就诊更清晰、更高效、更有温度。</p>

        <div class="brand-features">
          <div class="brand-feature">
            <span class="feature-icon"><i class="el-icon-tickets"></i></span>
            <div>
              <b>窗口挂号</b>
              <small>号别、排班、号源一站完成</small>
            </div>
          </div>
          <div class="brand-feature">
            <span class="feature-icon"><i class="el-icon-user"></i></span>
            <div>
              <b>门诊医生站</b>
              <small>病历、开单、处方与结果</small>
            </div>
          </div>
          <div class="brand-feature">
            <span class="feature-icon"><i class="el-icon-monitor"></i></span>
            <div>
              <b>医技与药房</b>
              <small>检查、检验、处置、发药闭环</small>
            </div>
          </div>
        </div>

        <div class="brand-stats">
          <div><b>6</b><span>业务角色</span></div>
          <div><b>32</b><span>功能页面</span></div>
          <div><b>15</b><span>数据表</span></div>
        </div>

        <div class="brand-glow glow-one"></div>
        <div class="brand-glow glow-two"></div>
        <div class="brand-grid"></div>
      </section>

      <section class="login-panel">
        <div class="login-title">欢迎登录</div>
        <div class="login-subtitle">请使用员工真实姓名与密码进入工作台</div>

        <el-form :model="loginForm" class="login-form" @submit.native.prevent>
          <el-form-item>
            <el-input
              v-model="loginForm.username"
              placeholder="请输入员工真实姓名"
              prefix-icon="el-icon-user"
              size="medium"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="el-icon-lock"
              show-password
              size="medium"
              @keyup.enter.native="submitClick"
            />
          </el-form-item>
          <div class="login-options">
            <el-checkbox v-model="checked">记住密码</el-checkbox>
            <span class="login-hint"><i class="el-icon-lock"></i> 安全登录</span>
          </div>
          <el-button type="primary" class="login-button" :loading="loading" @click="submitClick">
            登 录
          </el-button>
        </el-form>

        <div class="demo-head">
          <span>演示账号</span>
          <em>点击账号快速填充</em>
        </div>
        <div class="demo-grid">
          <div class="demo-item" @click="fillDemo('挂号')">
            <span class="demo-role">挂号收费</span>
            <span class="demo-account">挂号 / 123</span>
          </div>
          <div class="demo-item" @click="fillDemo('范无病')">
            <span class="demo-role">门诊医生</span>
            <span class="demo-account">范无病 / 123</span>
          </div>
          <div class="demo-item" @click="fillDemo('检查')">
            <span class="demo-role">检查技师</span>
            <span class="demo-account">检查 / 123</span>
          </div>
          <div class="demo-item" @click="fillDemo('检验')">
            <span class="demo-role">检验技师</span>
            <span class="demo-account">检验 / 123</span>
          </div>
          <div class="demo-item" @click="fillDemo('处置')">
            <span class="demo-role">处置技师</span>
            <span class="demo-account">处置 / 123</span>
          </div>
          <div class="demo-item" @click="fillDemo('药房')">
            <span class="demo-role">药房药师</span>
            <span class="demo-account">药房 / 123</span>
          </div>
          <div class="demo-item demo-item-wide" @click="fillDemo('root')">
            <span class="demo-role">系统管理员</span>
            <span class="demo-account">root / 123（全部菜单）</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import { DRUG_URL, getHomePath } from '../utils'

export default {
  name: 'Login',
  data () {
    return {
      checked: false,
      loginForm: { username: '', password: '' },
      loading: false
    }
  },
  mounted () {
    this.rememberPassword()
  },
  methods: {
    rememberPassword () {
      const saved = localStorage.getItem('remember_password')
      if (saved) {
        try {
          this.loginForm = JSON.parse(saved)
          this.checked = true
        } catch (e) {
          localStorage.removeItem('remember_password')
        }
      }
    },
    fillDemo (username) {
      this.loginForm.username = username
      this.loginForm.password = '123'
    },
    submitClick () {
      if (!this.loginForm.username || !this.loginForm.password) {
        this.$message({ type: 'info', message: '用户名和密码不能为空!' })
        return
      }
      this.loading = true
      this.$http.get(DRUG_URL + '/login', {
        params: {
          username: this.loginForm.username,
          password: this.loginForm.password
        }
      }).then(resp => {
        const userInfo = resp.data
        if (!userInfo || userInfo.length === 0) {
          this.$message({ message: '用户名或密码 不存在或错误!', type: 'error' })
        } else {
          sessionStorage.setItem('Flag', 'isLogin')
          sessionStorage.setItem('loginUser', JSON.stringify(userInfo[0]))
          this.$message({ message: '欢迎 ' + userInfo[0].realname + ' 登录成功!', type: 'success' })
          if (this.checked) {
            localStorage.setItem('remember_password', JSON.stringify(this.loginForm))
          } else {
            localStorage.removeItem('remember_password')
          }
          this.$router.replace({ path: getHomePath(userInfo[0].dept_type) })
        }
      }).catch(() => {
        this.$message.error('登录服务不可用，请确认 8091 端口后端已启动')
      }).finally(() => {
        this.loading = false
      })
    }
  }
}
</script>

<style scoped>
.login-bg {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 28px;
  overflow: auto;
  background:
    radial-gradient(circle at 12% 12%, rgba(79, 172, 254, 0.3) 0%, rgba(79, 172, 254, 0) 32%),
    radial-gradient(circle at 88% 82%, rgba(20, 184, 166, 0.26) 0%, rgba(20, 184, 166, 0) 34%),
    linear-gradient(135deg, #eaf4ff 0%, #f4f9ff 48%, #e9fbf7 100%);
}

.login-bg::before {
  content: "";
  position: absolute;
  top: 8%;
  left: 6%;
  width: 180px;
  height: 180px;
  border: 1px solid rgba(47, 124, 246, 0.12);
  border-radius: 50%;
}

.login-bg::after {
  content: "";
  position: absolute;
  right: 8%;
  bottom: 8%;
  width: 250px;
  height: 250px;
  border: 1px dashed rgba(20, 184, 166, 0.2);
  border-radius: 50%;
}

.login-shell {
  position: relative;
  z-index: 1;
  display: flex;
  width: 980px;
  max-width: 100%;
  min-height: 610px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 30px 80px rgba(22, 66, 120, 0.18), 0 6px 18px rgba(22, 66, 120, 0.07);
}

.login-brand {
  position: relative;
  display: flex;
  flex: 1.05;
  flex-direction: column;
  justify-content: center;
  padding: 52px 46px;
  overflow: hidden;
  color: #fff;
  background: linear-gradient(145deg, #0d2d52 0%, #0f4c75 52%, #0c6b7c 100%);
}

.brand-pill {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.5px;
  backdrop-filter: blur(8px);
}

.brand-pill i {
  color: #86e7dc;
  font-size: 16px;
}

.brand-headline {
  margin: 28px 0 14px;
  font-size: 36px;
  font-weight: 800;
  line-height: 1.28;
  letter-spacing: 0.5px;
}

.brand-desc {
  max-width: 350px;
  margin: 0;
  color: #b8d5ec;
  font-size: 14px;
  line-height: 1.9;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 32px;
}

.brand-feature {
  display: flex;
  align-items: center;
  gap: 12px;
}

.feature-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 11px;
  color: #9bf1e7;
  font-size: 18px;
  background: rgba(255, 255, 255, 0.09);
}

.brand-feature b {
  display: block;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}

.brand-feature small {
  display: block;
  margin-top: 2px;
  color: #9fc5e1;
  font-size: 12px;
}

.brand-stats {
  display: flex;
  gap: 28px;
  margin-top: 34px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.brand-stats div {
  display: flex;
  flex-direction: column;
}

.brand-stats b {
  color: #fff;
  font-size: 24px;
  font-weight: 800;
  line-height: 1.1;
}

.brand-stats span {
  margin-top: 4px;
  color: #a5c6df;
  font-size: 12px;
}

.brand-glow {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.glow-one {
  top: -110px;
  right: -110px;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(56, 189, 248, 0) 70%);
}

.glow-two {
  bottom: -100px;
  left: -90px;
  width: 260px;
  height: 260px;
  background: radial-gradient(circle, rgba(20, 184, 166, 0.25) 0%, rgba(20, 184, 166, 0) 70%);
}

.brand-grid {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  opacity: 0.05;
  background-image: linear-gradient(rgba(255, 255, 255, 0.9) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.9) 1px, transparent 1px);
  background-size: 34px 34px;
  pointer-events: none;
}

.login-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  padding: 44px 44px 36px;
  background: #fff;
}

.login-title {
  margin-bottom: 6px;
  color: #17324d;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.login-subtitle {
  margin-bottom: 26px;
  color: #8a9db4;
  font-size: 13px;
}

.login-form .el-form-item {
  margin-bottom: 18px;
}

.login-form ::v-deep .el-input__inner {
  height: 44px;
  line-height: 44px;
  padding-left: 38px;
  background: #f8fbff;
  border-color: #e1ecf9;
  border-radius: 10px;
  font-size: 14px;
}

.login-form ::v-deep .el-input__prefix {
  left: 10px;
  color: #7c9cc0;
  font-size: 16px;
}

.login-form ::v-deep .el-input__inner:focus {
  background: #fff;
  border-color: #2f7cf6;
  box-shadow: 0 0 0 3px rgba(47, 124, 246, 0.12);
}

.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.login-hint {
  color: #9fb0c4;
  font-size: 12px;
}

.login-button {
  width: 100%;
  height: 44px;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 2px;
}

.demo-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 26px;
  margin-bottom: 10px;
  padding-top: 18px;
  border-top: 1px dashed #e3edf9;
}

.demo-head span {
  color: #3a5678;
  font-size: 13px;
  font-weight: 700;
}

.demo-head em {
  color: #9fb0c4;
  font-size: 12px;
  font-style: normal;
}

.demo-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.demo-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 10px;
  cursor: pointer;
  border: 1px solid #e6effb;
  border-radius: 10px;
  background: #f9fcff;
  transition: all 0.2s ease;
}

.demo-item:hover {
  border-color: #9bc4fb;
  background: #eef6ff;
  box-shadow: 0 4px 12px rgba(47, 124, 246, 0.1);
  transform: translateY(-1px);
}

.demo-item-wide {
  grid-column: 1 / -1;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.demo-role {
  color: #3e5c7e;
  font-size: 12px;
  font-weight: 600;
}

.demo-account {
  color: #8c9fb6;
  font-size: 11px;
}

@media (max-width: 860px) {
  .login-bg {
    padding: 16px;
  }
  .login-shell {
    flex-direction: column;
    min-height: auto;
  }
  .login-brand {
    padding: 28px 28px 24px;
  }
  .brand-headline {
    margin: 16px 0 8px;
    font-size: 25px;
  }
  .brand-features,
  .brand-stats {
    display: none;
  }
  .login-panel {
    padding: 26px 24px 24px;
  }
}
</style>