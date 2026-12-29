<template>
  <div class="page-card">
    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">看诊记录</span>
        <span class="card-tip">查看本人名下状态为已挂号、接诊中、看诊结束的患者，可接诊或结束看诊</span>
        <el-button size="mini" icon="el-icon-refresh" style="margin-left: auto" @click="loadList">刷新</el-button>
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
        <el-table-column prop="case_number" label="病历号" width="115" />
        <el-table-column prop="real_name" label="姓名" width="95" />
        <el-table-column prop="gender" label="性别" width="60" align="center" />
        <el-table-column prop="age" label="年龄" width="60" align="center" />
        <el-table-column prop="dept_name" label="科室" width="130" show-overflow-tooltip />
        <el-table-column label="就诊时间" width="160" align="center">
          <template slot-scope="scope">{{ formatTime(scope.row.visit_date) }}</template>
        </el-table-column>
        <el-table-column prop="noon" label="午别" width="65" align="center" />
        <el-table-column label="挂号费" width="85" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.regist_money) }}</template>
        </el-table-column>
        <el-table-column label="就诊状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" :type="stateTagType(scope.row.visit_state)">{{ stateText(scope.row.visit_state) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="260" align="center">
          <template slot-scope="scope">
            <el-button v-if="scope.row.visit_state === 1" type="primary" size="mini" @click="accept(scope.row)">接诊</el-button>
            <template v-if="scope.row.visit_state === 2">
              <el-button type="primary" size="mini" @click="goRecord(scope.row)">继续诊疗</el-button>
              <el-button type="success" size="mini" plain @click="finish(scope.row)">结束看诊</el-button>
            </template>
            <template v-if="scope.row.visit_state === 3">
              <el-button type="info" size="mini" plain @click="goRecord(scope.row)">查看病历</el-button>
              <el-button type="warning" size="mini" plain @click="goExpense(scope.row)">费用查询</el-button>
            </template>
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
  name: 'PhysicianHistory',
  data () {
    return {
      employeeId: null,
      loading: false,
      query: { case_number: '', real_name: '' },
      list: [],
      page: { nowPageNumber: 1, pageSize: 10, total: 0 }
    }
  },
  mounted () {
    const user = getLoginUser()
    this.employeeId = user.dept_type === '门诊' ? user.id : null
    this.loadList()
  },
  methods: {
    formatTime,
    formatMoney,
    stateText,
    stateTagType,
    loadList () {
      this.loading = true
      const params = {
        case_number: this.query.case_number,
        real_name: this.query.real_name,
        nowPageNumber: this.page.nowPageNumber,
        pageSize: this.page.pageSize
      }
      if (this.employeeId) params.employee_id = this.employeeId
      this.$http.get(OUT_URL + '/getPatientQuery', { params }).then(resp => {
        const data = resp.data || {}
        this.list = data.list || []
        this.page.total = data.totalCount || 0
      }).catch(() => {
        this.$message.error('加载看诊记录失败')
      }).finally(() => {
        this.loading = false
      })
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
    goRecord (row) {
      sessionStorage.setItem('currentRegisterId', row.id)
      sessionStorage.setItem('currentPatientName', row.real_name)
      this.$router.push({ path: '/home_medical_record', query: { register_id: row.id, name: row.real_name } })
    },
    goExpense (row) {
      sessionStorage.setItem('currentRegisterId', row.id)
      sessionStorage.setItem('currentPatientName', row.real_name)
      this.$router.push({ path: '/expense_query', query: { register_id: row.id, name: row.real_name } })
    },
    accept (row) {
      this.$http.get(OUT_URL + '/treatPatient', { params: { id: row.id } }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error' || data.status === 'warning') {
          this.$message.warning(data.msg || '接诊失败')
          this.loadList()
          return
        }
        this.$message.success(data.msg || '接诊成功')
        this.goRecord(row)
      }).catch(() => {
        this.$message.error('接诊失败')
      })
    },
    finish (row) {
      this.$confirm('确定结束患者 ' + row.real_name + ' 的本次看诊吗？结束后状态变为“看诊结束”。', '结束看诊', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        return this.$http.get(OUT_URL + '/finishTreat', { params: { id: row.id } })
      }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error' || data.status === 'warning') {
          this.$message.warning(data.msg || '操作失败')
        } else {
          this.$message.success(data.msg || '看诊结束')
        }
        this.loadList()
      }).catch(error => {
        if (error !== 'cancel' && error !== 'close') {
          this.$message.error('结束看诊失败')
        }
      })
    }
  }
}
</script>

<style scoped>
.page-card {
  min-height: 100%;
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