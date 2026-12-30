<template>
  <div class="login-bg">
    <div class="login-wash wash-one" aria-hidden="true"></div>
    <div class="login-wash wash-two" aria-hidden="true"></div>

    <div class="login-shell">
      <section class="login-brand">
        <div class="brand-topline">
          <div class="brand-pill">
            <span class="brand-mark"><i class="el-icon-first-aid-kit"></i></span>
            <span>东软云医院 HIS</span>
          </div>
          <span class="brand-tag">门诊信息系统</span>
        </div>

        <div class="brand-main">
          <div class="brand-kicker">CLOUD HOSPITAL · OUTPATIENT</div>
          <h1 class="brand-headline">智慧门诊<br /><span>全流程协同</span></h1>
          <p class="brand-desc">连接挂号、诊疗、收费、医技与药房，让每一次就诊更清晰、更高效、更有温度。</p>
        </div>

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
          <div><b>07</b><span>业务角色</span></div>
          <div><b>33</b><span>功能页面</span></div>
          <div><b>15</b><span>数据表</span></div>
        </div>

        <svg class="brand-waves" viewBox="0 0 640 200" preserveAspectRatio="none" aria-hidden="true">
          <path class="wave-fill" d="M0 132 C95 96 170 152 258 124 S425 88 515 128 S605 150 640 128 L640 200 L0 200 Z" />
          <path d="M0 112 C95 76 170 134 258 106 S425 70 515 110 S605 132 640 112" />
          <path d="M0 142 C100 108 176 160 264 134 S430 100 520 136 S608 158 640 140" />
          <path d="M0 170 C108 140 184 184 272 160 S436 128 526 160 S612 180 640 164" />
        </svg>
      </section>

      <section class="login-panel">
        <div class="panel-topline">
          <span class="panel-label"><i class="panel-dot"></i>员工登录</span>
          <span>STAFF LOGIN</span>
        </div>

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
            <span class="demo-role">超级管理员</span>
            <span class="demo-account">root / 123（全部菜单 + 坐诊看板）</span>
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
  padding: 32px;
  overflow: auto;
  background:
    radial-gradient(circle at 10% 15%, rgba(143, 192, 209, 0.22) 0%, rgba(143, 192, 209, 0) 34%),
    radial-gradient(circle at 90% 85%, rgba(134, 169, 154, 0.15) 0%, rgba(134, 169, 154, 0) 32%),
    linear-gradient(135deg, #f8fbfc 0%, #f2f9fb 52%, #f7fbfa 100%);
}

.login-wash {
  position: fixed;
  border-radius: 50%;
  pointer-events: none;
}

.wash-one {
  top: -150px;
  right: -120px;
  width: 430px;
  height: 430px;
  background: rgba(143, 192, 209, 0.12);
}

.wash-two {
  bottom: -160px;
  left: -110px;
  width: 380px;
  height: 380px;
  background: rgba(134, 169, 154, 0.1);
}

.login-shell {
  position: relative;
  z-index: 1;
  display: flex;
  width: 1040px;
  max-width: 100%;
  min-height: 630px;
  overflow: hidden;
  border: 1px solid #e1edf2;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 24px 70px rgba(54, 110, 136, 0.13), 0 4px 14px rgba(54, 110, 136, 0.05);
}

.login-brand {
  position: relative;
  display: flex;
  flex: 0.98;
  flex-direction: column;
  padding: 40px 42px 34px;
  overflow: hidden;
  color: #ffffff;
  background: linear-gradient(155deg, #5b9ab4 0%, #6da7be 48%, #8bbccb 100%);
}

.login-brand::before {
  content: "";
  position: absolute;
  top: -110px;
  right: -90px;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 70%);
  pointer-events: none;
}

.login-brand::after {
  content: "";
  position: absolute;
  bottom: -170px;
  left: -110px;
  width: 370px;
  height: 370px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 50%;
  pointer-events: none;
}

.brand-topline,
.brand-main,
.brand-features,
.brand-stats {
  position: relative;
  z-index: 2;
}

.brand-topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand-pill {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.4px;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.16);
  font-size: 15px;
}

.brand-tag {
  padding: 5px 10px;
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.84);
  font-size: 11px;
  letter-spacing: 0.4px;
}

.brand-main {
  margin-top: 44px;
}

.brand-kicker {
  color: rgba(255, 255, 255, 0.72);
  font-size: 10.5px;
  letter-spacing: 1.8px;
}

.brand-headline {
  margin: 14px 0 12px;
  color: #ffffff;
  font-size: 38px;
  font-weight: 600;
  line-height: 1.28;
  letter-spacing: 1.2px;
}

.brand-headline span {
  color: #f1f9fc;
  font-weight: 400;
}

.brand-desc {
  max-width: 350px;
  margin: 0;
  color: rgba(255, 255, 255, 0.84);
  font-size: 13px;
  line-height: 1.9;
  letter-spacing: 0.2px;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 30px;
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
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 9px;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.14);
  font-size: 16px;
}

.brand-feature b {
  display: block;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
}

.brand-feature small {
  display: block;
  margin-top: 2px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 11.5px;
}

.brand-stats {
  display: flex;
  margin-top: auto;
  padding-top: 22px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.brand-stats div {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding-left: 18px;
  border-left: 1px solid rgba(255, 255, 255, 0.18);
}

.brand-stats div:first-child {
  padding-left: 0;
  border-left: none;
}

.brand-stats b {
  color: #ffffff;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.1;
}

.brand-stats span {
  margin-top: 4px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 11px;
  letter-spacing: 0.3px;
}

.brand-waves {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 0;
  width: 100%;
  height: 170px;
  pointer-events: none;
}

.brand-waves path {
  fill: none;
  stroke: rgba(255, 255, 255, 0.17);
  stroke-width: 1;
}

.brand-waves path.wave-fill {
  fill: rgba(255, 255, 255, 0.055);
  stroke: none;
}

.brand-waves path:nth-child(3) {
  stroke: rgba(255, 255, 255, 0.11);
}

.brand-waves path:nth-child(4) {
  stroke: rgba(255, 255, 255, 0.075);
}

.login-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  padding: 40px 42px 34px;
  background: #ffffff;
}

.panel-topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eef4f7;
  color: #9db1ba;
  font-size: 10.5px;
  letter-spacing: 1.2px;
}

.panel-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #5b7a88;
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.4px;
}

.panel-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #86a99a;
}

.login-title {
  margin-bottom: 7px;
  color: #274450;
  font-size: 27px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: 0.6px;
}

.login-subtitle {
  margin-bottom: 24px;
  color: #8fa5b0;
  font-size: 12.5px;
}

.login-form .el-form-item {
  margin-bottom: 16px;
}

.login-form ::v-deep .el-input__inner {
  height: 44px;
  line-height: 44px;
  padding-left: 34px;
  background: #f8fbfc;
  border-color: #dbe8ee;
  border-radius: 8px;
  color: #34515e;
  font-size: 14px;
}

.login-form ::v-deep .el-input__inner:hover {
  border-color: #b7d2de;
}

.login-form ::v-deep .el-input__inner:focus {
  background: #ffffff;
  border-color: #6aa5bd;
  box-shadow: 0 0 0 3px rgba(93, 157, 183, 0.13);
}

.login-form ::v-deep .el-input__prefix {
  left: 10px;
  color: #93b0bd;
  font-size: 15px;
}

.login-form ::v-deep .el-input__suffix {
  color: #9ab3be;
}

.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 2px 0 18px;
}

.login-options ::v-deep .el-checkbox__label {
  color: #738c98;
  font-size: 12.5px;
}

.login-hint {
  color: #9db1ba;
  font-size: 11.5px;
}

.login-hint i {
  margin-right: 3px;
}

.login-button {
  width: 100%;
  height: 44px;
  border-radius: 8px;
  color: #ffffff;
  background: #5d9db7;
  border-color: #5d9db7;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 3px;
  box-shadow: 0 6px 16px rgba(93, 157, 183, 0.22);
}

.login-button:hover,
.login-button:focus {
  background: #4787a2;
  border-color: #4787a2;
  box-shadow: 0 8px 20px rgba(71, 135, 162, 0.26);
  transform: translateY(-1px);
}

.demo-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 24px;
  margin-bottom: 9px;
  padding-top: 16px;
  border-top: 1px solid #eef4f7;
}

.demo-head span {
  color: #5a7886;
  font-size: 12.5px;
  font-weight: 600;
}

.demo-head em {
  color: #9db1ba;
  font-size: 11px;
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
  gap: 2px;
  padding: 9px 11px;
  cursor: pointer;
  border: 1px solid #e6f0f4;
  border-radius: 8px;
  background: #f8fbfc;
  transition: all 0.18s ease;
}

.demo-item:hover {
  border-color: #a9cbd9;
  background: #eef7fa;
  transform: translateY(-1px);
}

.demo-item-wide {
  grid-column: 1 / -1;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.demo-role {
  color: #4a6a78;
  font-size: 12px;
  font-weight: 600;
}

.demo-account {
  color: #93a9b3;
  font-size: 10.5px;
}

@media (max-width: 880px) {
  .login-bg {
    padding: 18px;
  }
  .login-shell {
    flex-direction: column;
    min-height: auto;
  }
  .login-brand {
    padding: 28px 28px 24px;
  }
  .brand-main {
    margin-top: 22px;
  }
  .brand-headline {
    margin: 10px 0 8px;
    font-size: 29px;
  }
  .brand-features,
  .brand-stats {
    display: none;
  }
  .brand-waves {
    height: 100px;
  }
  .login-panel {
    padding: 26px 24px 24px;
  }
  .login-title {
    font-size: 24px;
  }
}
</style>