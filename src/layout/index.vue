<template>
  <el-container class="layout-container">
    <el-aside width="236px" class="layout-aside">
      <div class="logo">
        <div class="logo-mark">
          <i class="el-icon-first-aid-kit"></i>
        </div>
        <div class="logo-text">
          <span class="logo-title">云医院 HIS</span>
          <span class="logo-sub">门诊信息系统</span>
        </div>
      </div>

      <div class="menu-section-label">
        <span>业务导航</span>
        <em>NAVIGATION</em>
      </div>
      <el-menu
        :default-active="$route.path"
        router
        background-color="transparent"
        text-color="#68818d"
        active-text-color="#2f7894"
        class="layout-menu"
      >
        <template v-for="(item, index) in menuList">
          <el-submenu
            v-if="item.children && !item.hidden && item.meta && (item.meta.type === dept_type || dept_type === 'root')"
            :key="index"
            :index="'group-' + index"
          >
            <template slot="title">
              <i :class="item.iconCls"></i>
              <span>{{ item.meta && item.meta.title ? item.meta.title : item.name }}</span>
            </template>
            <el-menu-item v-for="(child, cindex) in item.children" :key="cindex" :index="child.path">
              {{ child.meta && child.meta.title ? child.meta.title : child.name }}
            </el-menu-item>
          </el-submenu>
        </template>
      </el-menu>

      <div class="aside-footer">
        <span class="status-dot"></span>
        <div class="aside-footer-text">
          <div class="aside-footer-title">系统运行正常</div>
          <div class="aside-footer-sub">门诊全流程协同</div>
        </div>
      </div>
    </el-aside>

    <el-container class="layout-body">
      <el-header height="72px" class="layout-header">
        <div class="header-left">
          <div class="header-kicker">
            <span>东软云医院 HIS</span>
            <i></i>
            <span>门诊工作台</span>
          </div>
          <div class="header-title">{{ pageTitle }}</div>
          <div class="header-subtitle">{{ todayText }} · 门诊业务工作台</div>
        </div>
        <div class="header-right">
          <el-tag size="mini" effect="plain" class="role-tag">{{ roleLabel }}</el-tag>
          <div class="user-box">
            <div class="user-avatar">{{ userInitial }}</div>
            <div class="user-meta">
              <span class="user-name">{{ titleUserName }}</span>
              <span class="user-dept">{{ roleLabel }}</span>
            </div>
          </div>
          <el-dropdown @command="dropdownClick">
            <span class="el-dropdown-link">
              <i class="el-icon-setting"></i> 操作<i class="el-icon-arrow-down el-icon--right"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="logout" icon="el-icon-switch-button">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
export default {
  name: 'Layout',
  data () {
    return {
      menuList: [],
      titleUserName: '',
      dept_type: ''
    }
  },
  computed: {
    pageTitle () {
      const group = (this.$route.matched || []).find(route => route.meta && route.meta.type)
      if (!group) return '云医院 HIS'
      const groupTitle = group.meta.title || group.name
      const meta = this.$route.meta || {}
      const pageTitle = meta.title || this.$route.name || ''
      return pageTitle && pageTitle !== groupTitle ? groupTitle + ' / ' + pageTitle : groupTitle
    },
    roleLabel () {
      const map = {
        root: '超级管理员',
        财务: '挂号收费',
        门诊: '门诊医生',
        检查: '检查技师',
        检验: '检验技师',
        处置: '处置技师',
        药房: '药房药师'
      }
      return map[this.dept_type] || '系统用户'
    },
    userInitial () {
      const name = (this.titleUserName || '').trim()
      return name ? name.charAt(0) : '医'
    },
    todayText () {
      const date = new Date()
      const weeks = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
      return date.getFullYear() + '年' + (date.getMonth() + 1) + '月' + date.getDate() + '日 ' + weeks[date.getDay()]
    }
  },
  mounted () {
    this.menuList = this.$router.options.routes
    const loginUserStr = sessionStorage.getItem('loginUser')
    if (loginUserStr) {
      const loginUser = JSON.parse(loginUserStr)
      this.titleUserName = loginUser.realname
      this.dept_type = loginUser.dept_type
    } else {
      this.$router.replace('/login')
    }
  },
  methods: {
    dropdownClick (command) {
      if (command === 'logout') {
        sessionStorage.removeItem('loginUser')
        sessionStorage.removeItem('Flag')
        sessionStorage.removeItem('currentRegisterId')
        sessionStorage.removeItem('currentPatientName')
        this.$router.replace('/login')
      }
    }
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  overflow: hidden;
  background: #f6fafc;
}

.layout-aside {
  position: relative;
  z-index: 5;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #ffffff;
  border-right: 1px solid #e2edf2;
  box-shadow: 2px 0 16px rgba(63, 127, 153, 0.04);
}

.layout-aside::before {
  content: "";
  position: absolute;
  top: -100px;
  right: -100px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(143, 192, 209, 0.16) 0%, rgba(143, 192, 209, 0) 70%);
  pointer-events: none;
}

.logo {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 11px;
  height: 72px;
  padding: 0 20px;
  flex-shrink: 0;
  border-bottom: 1px solid #eef4f7;
}

.logo-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 10px;
  color: #ffffff;
  background: linear-gradient(135deg, #6ba8c0 0%, #8dc0d1 100%);
  box-shadow: 0 6px 14px rgba(93, 157, 183, 0.22);
  font-size: 18px;
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.logo-title {
  color: #274450;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: 0.6px;
}

.logo-sub {
  color: #94a9b3;
  font-size: 10.5px;
  line-height: 1.1;
  letter-spacing: 0.8px;
}

.menu-section-label {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px 9px;
  flex-shrink: 0;
  color: #a0b4bd;
}

.menu-section-label span {
  color: #8fa5b0;
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 1px;
}

.menu-section-label em {
  font-size: 9.5px;
  font-style: normal;
  letter-spacing: 1.2px;
}

.layout-menu {
  position: relative;
  z-index: 2;
  flex: 1;
  min-height: 0;
  padding: 0 12px 12px;
  overflow-x: hidden;
  overflow-y: auto;
  border-right: none;
  background: transparent !important;
}

.layout-menu::-webkit-scrollbar {
  width: 4px;
}

.layout-menu::-webkit-scrollbar-thumb {
  background: #d5e4ea;
}

.layout-menu ::v-deep .el-submenu__title {
  height: 42px;
  line-height: 42px;
  margin-bottom: 2px;
  padding: 0 12px !important;
  color: #68818d !important;
  font-size: 13px;
  letter-spacing: 0.2px;
  border-radius: 8px;
  transition: all 0.18s ease;
}

.layout-menu ::v-deep .el-submenu__title i {
  color: #8daab7;
  font-size: 14px;
  margin-right: 7px;
}

.layout-menu ::v-deep .el-submenu__title:hover {
  background: #f3f9fb !important;
  color: #3f7f99 !important;
}

.layout-menu ::v-deep .el-submenu.is-opened > .el-submenu__title {
  background: #f1f8fb !important;
  color: #3f7f99 !important;
}

.layout-menu ::v-deep .el-submenu .el-menu {
  padding: 1px 0 6px;
  background: transparent !important;
}

.layout-menu ::v-deep .el-menu-item {
  height: 38px;
  min-width: 0;
  line-height: 38px;
  margin: 1px 0;
  padding: 0 12px 0 36px !important;
  color: #6a838f !important;
  font-size: 12.5px;
  letter-spacing: 0.1px;
  border-radius: 7px;
  transition: all 0.18s ease;
}

.layout-menu ::v-deep .el-menu-item:hover {
  color: #3f7f99 !important;
  background: #f3f9fb !important;
}

.layout-menu ::v-deep .el-menu-item.is-active {
  position: relative;
  color: #2f7894 !important;
  background: #e8f4f8 !important;
  font-weight: 600;
  box-shadow: none;
}

.layout-menu ::v-deep .el-menu-item.is-active::before {
  content: "";
  position: absolute;
  top: 9px;
  bottom: 9px;
  left: 0;
  width: 3px;
  border-radius: 3px;
  background: #5d9db7;
}

.layout-menu ::v-deep .el-submenu__icon-arrow {
  right: 11px;
  color: #a1b6bf;
  font-size: 11px;
}

.aside-footer {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 12px 12px;
  padding: 14px 10px 6px;
  flex-shrink: 0;
  border-top: 1px solid #edf4f7;
}

.status-dot {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #86a99a;
  box-shadow: 0 0 0 4px rgba(134, 169, 154, 0.14);
}

.aside-footer-title {
  color: #4c6c7a;
  font-size: 12px;
  letter-spacing: 0.2px;
}

.aside-footer-sub {
  margin-top: 2px;
  color: #93a8b2;
  font-size: 10px;
  letter-spacing: 0.4px;
}

.layout-body {
  min-width: 0;
  height: 100vh;
  overflow: hidden;
  background: #f6fafc;
}

.layout-header {
  position: relative;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px !important;
  padding: 0 26px;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1px solid #e2edf2;
  box-shadow: 0 2px 10px rgba(63, 127, 153, 0.03);
  backdrop-filter: blur(8px);
}

.header-left {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.header-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 3px;
  color: #95abb6;
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0.6px;
  white-space: nowrap;
}

.header-kicker i {
  display: inline-block;
  width: 18px;
  height: 1px;
  background: #c6dce5;
}

.header-title {
  max-width: 620px;
  overflow: hidden;
  color: #274450;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: 0.6px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.header-subtitle {
  margin-top: 3px;
  color: #8ba2ad;
  font-size: 11px;
  line-height: 1.2;
  letter-spacing: 0.2px;
  white-space: nowrap;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
}

.role-tag {
  height: 26px;
  padding: 0 11px;
  line-height: 24px;
  color: #3f7f99 !important;
  background: #f4fafc !important;
  border: 1px solid #b9d4df !important;
  border-radius: 6px;
  font-size: 11.5px;
  letter-spacing: 0.2px;
}

.user-box {
  display: flex;
  align-items: center;
  gap: 9px;
  padding-left: 14px;
  border-left: 1px solid #e8f0f4;
}

.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: 1px solid #bfd8e3;
  border-radius: 50%;
  color: #3f7f99;
  background: #edf6fa;
  font-size: 14px;
  font-weight: 600;
}

.user-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  color: #345361;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.1;
}

.user-dept {
  color: #92a7b1;
  font-size: 10.5px;
  line-height: 1.1;
}

.el-dropdown-link {
  color: #607b88;
  font-size: 12px;
  cursor: pointer;
  outline: none;
}

.el-dropdown-link:hover {
  color: #3f7f99;
}

.layout-main {
  position: relative;
  min-height: 0;
  padding: 22px 24px 26px;
  overflow-y: auto;
  background-color: #f6fafc;
  background-image:
    radial-gradient(ellipse at 100% 0%, rgba(143, 192, 209, 0.16) 0%, rgba(143, 192, 209, 0) 40%),
    radial-gradient(ellipse at 0% 100%, rgba(134, 169, 154, 0.1) 0%, rgba(134, 169, 154, 0) 36%);
  background-repeat: no-repeat;
}

@media (max-width: 1100px) {
  .layout-header {
    padding: 0 20px;
  }
  .layout-main {
    padding: 18px 18px 22px;
  }
  .user-meta {
    display: none;
  }
}

@media (max-width: 820px) {
  .role-tag {
    display: none;
  }
  .header-kicker {
    display: none;
  }
  .header-title {
    max-width: 260px;
    font-size: 17px;
  }
  .header-subtitle {
    font-size: 9.5px;
  }
}
</style>