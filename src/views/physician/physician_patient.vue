<template>
  <div class="page-card">
    <div class="stat-row">
      <el-card shadow="never" class="stat-card">
        <div class="stat-num warning">{{ stats.wait }}</div>
        <div class="stat-label">{{ employeeId ? '我的候诊患者' : '今日候诊患者' }}</div>
      </el-card>
      <el-card shadow="never" class="stat-card">
        <div class="stat-num info">{{ stats.finish }}</div>
        <div class="stat-label">今日退号患者</div>
      </el-card>
      <el-card shadow="never" class="stat-card stat-tip-card">
        <div class="stat-tip">
          点击“接诊”后患者状态由“已挂号”变为“医生接诊”，系统自动进入医生诊疗（病历首页）页面。
        </div>
      </el-card>
    </div>

    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">候诊患者查看</span>
        <span class="card-tip">默认仅显示当天已挂号且等待接诊的患者</span>
        <el-button size="mini" icon="el-icon-refresh" style="margin-left: auto" @click="loadAll">刷新</el-button>
      </div>

      <el-form :inline="true" :model="query" size="small" class="search-form">
        <el-form-item label="病历号">
          <el-input v-model.trim="query.case_number" placeholder="请输入病历号" clearable @keyup.enter.native="search" />
        </el-form-item>
        <el-form-item label="患者姓名">
          <el-input v-model.trim="query.real_name" placeholder="请输入姓名" clearable @keyup.enter.native="search" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
          <el-button icon="el-icon-refresh" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="list" border stripe style="width: 100%">
        <el-table-column prop="case_number" label="病历号" width="120" />
        <el-table-column prop="real_name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="65" align="center" />
        <el-table-column prop="age" label="年龄" width="65" align="center" />
        <el-table-column prop="card_number" label="身份证号" min-width="165" />
        <el-table-column prop="dept_name" label="挂号科室" width="140" show-overflow-tooltip />
        <el-table-column prop="employee_name" label="挂号医生" width="100" />
        <el-table-column label="就诊时间" width="165" align="center">
          <template slot-scope="scope">{{ formatTime(scope.row.visit_date) }}</template>
        </el-table-column>
        <el-table-column prop="noon" label="午别" width="65" align="center" />
        <el-table-column label="挂号费" width="85" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.regist_money) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="95" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" :type="stateTagType(scope.row.visit_state)">{{ stateText(scope.row.visit_state) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="110" align="center">
          <template slot-scope="scope">
            <el-button type="primary" size="mini" :loading="treatingId === scope.row.id" @click="accept(scope.row)">接诊</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        class="pagination"
        background
        layout="total, sizes, prev, pager, next, jumper"
        :current-page="page.nowPageNumber"
        :page-size="page.pageSize"
        :page-sizes="[10, 20, 50]"
        :total="page.total"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>
  </div>
</template>

<script>
import {
  OUT_URL,
  formatTime,
  formatMoney,
  stateText,
  stateTagType,
  getLoginUser
} from '../../utils'

export default {
  name: 'PhysicianPatient',
  data () {
    return {
      employeeId: null,
      loading: false,
      treatingId: null,
      query: { case_number: '', real_name: '' },
      list: [],
      page: { nowPageNumber: 1, pageSize: 10, total: 0 },
      stats: { wait: 0, finish: 0 }
    }
  },
  mounted () {
    const user = getLoginUser()
    this.employeeId = user.dept_type === '门诊' ? user.id : null
    this.loadAll()
  },
  methods: {
    formatTime,
    formatMoney,
    stateText,
    stateTagType,
    buildParams () {
      const params = {
        case_number: this.query.case_number,
        real_name: this.query.real_name
      }
      if (this.employeeId) params.employee_id = this.employeeId
      return params
    },
    loadAll () {
      this.loadList()
      this.loadStats()
    },
    loadList () {
      this.loading = true
      const params = Object.assign(this.buildParams(), {
        nowPageNumber: this.page.nowPageNumber,
        pageSize: this.page.pageSize
      })
      this.$http.get(OUT_URL + '/getWaitPatient', { params }).then(resp => {
        const data = resp.data || {}
        this.list = data.list || []
        this.page.total = data.totalCount || 0
        this.stats.wait = this.page.total
      }).catch(() => {
        this.$message.error('加载候诊患者失败，请确认 8092 后端已启动')
      }).finally(() => {
        this.loading = false
      })
    },
    loadStats () {
      const params = {}
      if (this.employeeId) params.employee_id = this.employeeId
      this.$http.get(OUT_URL + '/getFinishPatientCount', { params }).then(resp => {
        this.stats.finish = Number(resp.data) || 0
      }).catch(() => {})
    },
    search () {
      this.page.nowPageNumber = 1
      this.loadList()
    },
    reset () {
      this.query = { case_number: '', real_name: '' }
      this.page.nowPageNumber = 1
      this.loadList()
    },
    handlePageChange (page) {
      this.page.nowPageNumber = page
      this.loadList()
    },
    handleSizeChange (size) {
      this.page.pageSize = size
      this.page.nowPageNumber = 1
      this.loadList()
    },
    accept (row) {
      this.treatingId = row.id
      this.$http.get(OUT_URL + '/treatPatient', { params: { id: row.id } }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error' || data.status === 'warning') {
          this.$message.warning(data.msg || '接诊失败')
          this.loadAll()
          return
        }
        this.$message.success(data.msg || '接诊成功')
        sessionStorage.setItem('currentRegisterId', row.id)
        sessionStorage.setItem('currentPatientName', row.real_name)
        this.$router.push({
          path: '/home_medical_record',
          query: { register_id: row.id, name: row.real_name }
        })
      }).catch(() => {
        this.$message.error('接诊失败，请稍后重试')
      }).finally(() => {
        this.treatingId = null
      })
    }
  }
}
</script>

<style scoped>
.page-card {
  min-height: 100%;
}
.stat-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}
.stat-card {
  width: 190px;
  text-align: center;
}
.stat-tip-card {
  flex: 1;
  width: auto;
  text-align: left;
}
.stat-num {
  font-size: 30px;
  font-weight: bold;
  line-height: 1.2;
}
.stat-num.warning {
  color: #e6a23c;
}
.stat-num.info {
  color: #909399;
}
.stat-label {
  margin-top: 6px;
  color: #909399;
  font-size: 14px;
}
.stat-tip {
  color: #606266;
  font-size: 13px;
  line-height: 1.8;
}
.card-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.card-title {
  font-size: 17px;
  font-weight: bold;
  color: #303133;
}
.card-tip {
  font-size: 13px;
  color: #909399;
}
.pagination {
  margin-top: 18px;
  text-align: right;
}
</style>