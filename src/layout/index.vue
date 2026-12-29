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

      <div class="menu-section-label">业务导航</div>
      <el-menu
        :default-active="$route.path"
        router
        background-color="transparent"
        text-color="#c9d9ee"
        active-text-color="#ffffff"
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
          <div class="aside-footer-sub">东软云医院 · 门诊全流程</div>
        </div>
      </div>
    </el-aside>

    <el-container class="layout-body">
      <el-header height="72px" class="layout-header">
        <div class="header-left">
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
        root: '系统管理员',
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
  background: #f3f7fc;
}

.layout-aside {
  position: relative;
  z-index: 5;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: linear-gradient(180deg, #0d2747 0%, #0b3a60 52%, #0d5574 100%);
  box-shadow: 4px 0 24px rgba(8, 32, 60, 0.18);
}

.layout-aside::before {
  content: "";
  position: absolute;
  top: -90px;
  right: -90px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, rgba(56, 189, 248, 0) 70%);
  pointer-events: none;
}

.layout-aside::after {
  content: "";
  position: absolute;
  bottom: 40px;
  left: -100px;
  width: 240px;
  height: 240px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(20, 184, 166, 0.14) 0%, rgba(20, 184, 166, 0) 70%);
  pointer-events: none;
}

.logo {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 78px;
  padding: 0 20px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.logo-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  color: #fff;
  font-size: 21px;
  background: linear-gradient(135deg, #3b8dfd 0%, #17b8a6 100%);
  box-shadow: 0 6px 16px rgba(23, 184, 166, 0.28);
}

.logo-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.logo-title {
  color: #fff;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.logo-sub {
  margin-top: 5px;
  color: #9ec0de;
  font-size: 12px;
  letter-spacing: 1px;
}

.menu-section-label {
  position: relative;
  z-index: 1;
  padding: 18px 22px 8px;
  color: #7fa3c8;
  font-size: 11px;
  letter-spacing: 2px;
}

.layout-menu {
  position: relative;
  z-index: 1;
  flex: 1;
  overflow-y: auto;
  padding: 0 10px 16px;
  border-right: none;
  background: transparent;
}

.layout-menu::-webkit-scrollbar {
  width: 4px;
}
.layout-menu::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.18);
}

.layout-menu .el-submenu__title {
  height: 46px;
  line-height: 46px;
  margin: 3px 0;
  border-radius: 10px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.layout-menu .el-submenu__title:hover {
  background: rgba(255, 255, 255, 0.08) !important;
  color: #fff !important;
}

.layout-menu .el-submenu.is-opened > .el-submenu__title {
  color: #fff !important;
  background: rgba(255, 255, 255, 0.06) !important;
}

.layout-menu .el-submenu__title i {
  color: #7cc4ff;
  font-size: 17px;
}

.layout-menu .el-menu--inline {
  padding: 3px 0 6px;
  background: rgba(5, 24, 45, 0.18) !important;
  border-radius: 10px;
}

.layout-menu .el-menu-item {
  height: 40px;
  line-height: 40px;
  min-width: 0;
  margin: 2px 0;
  padding-left: 48px !important;
  border-radius: 8px;
  font-size: 13px;
  color: #c9d9ee;
  transition: all 0.2s ease;
}

.layout-menu .el-menu-item:hover {
  color: #fff !important;
  background: rgba(255, 255, 255, 0.08) !important;
}

.layout-menu .el-menu-item.is-active {
  position: relative;
  color: #fff !important;
  font-weight: 600;
  background: linear-gradient(90deg, rgba(47, 124, 246, 0.95) 0%, rgba(20, 184, 166, 0.9) 100%) !important;
  box-shadow: 0 5px 14px rgba(14, 116, 144, 0.32);
}

.layout-menu .el-menu-item.is-active::before {
  content: "";
  position: absolute;
  left: 10px;
  top: 50%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #fff;
  transform: translateY(-50%);
}

.aside-footer {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 12px 16px 18px;
  padding: 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(6px);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.16);
}

.aside-footer-title {
  color: #e7f3ff;
  font-size: 12px;
  font-weight: 600;
}

.aside-footer-sub {
  margin-top: 3px;
  color: #8fafce;
  font-size: 11px;
}

.layout-body {
  min-width: 0;
  height: 100vh;
  overflow: hidden;
}

.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
  padding: 0 28px;
  background: rgba(255, 255, 255, 0.92);
  border-bottom: 1px solid #e8f0fa;
  box-shadow: 0 4px 18px rgba(23, 50, 77, 0.04);
  backdrop-filter: blur(12px);
}

.header-left {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.header-title {
  overflow: hidden;
  color: #17324d;
  font-size: 19px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-subtitle {
  margin-top: 4px;
  color: #8a9db4;
  font-size: 12px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}

.role-tag {
  color: #2468e6;
  background: #edf5ff;
  border-color: #cfe2ff;
  border-radius: 999px;
  font-weight: 600;
}

.user-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 12px 4px 4px;
  border-radius: 999px;
  background: #f5f9ff;
  border: 1px solid #e6effb;
}

.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  background: linear-gradient(135deg, #3b8dfd 0%, #17b8a6 100%);
  box-shadow: 0 4px 10px rgba(47, 124, 246, 0.24);
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.user-name {
  color: #28435f;
  font-size: 13px;
  font-weight: 600;
}

.user-dept {
  margin-top: 2px;
  color: #8a9db4;
  font-size: 11px;
}

.el-dropdown-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 12px;
  cursor: pointer;
  color: #3d679b;
  font-size: 13px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.el-dropdown-link:hover {
  color: #1f5fd6;
  background: #edf5ff;
}

.layout-main {
  height: calc(100vh - 72px);
  padding: 22px 24px;
  overflow-y: auto;
  background:
    radial-gradient(circle at 12% 4%, rgba(47, 124, 246, 0.08) 0%, rgba(47, 124, 246, 0) 34%),
    radial-gradient(circle at 94% 96%, rgba(20, 184, 166, 0.08) 0%, rgba(20, 184, 166, 0) 32%),
    #f3f7fc;
}

@media (max-width: 900px) {
  .layout-aside {
    width: 196px !important;
  }
  .user-meta,
  .role-tag {
    display: none;
  }
  .layout-header {
    padding: 0 16px;
  }
  .layout-main {
    padding: 16px;
  }
}
</style>