<template>
  <div class="page-card">
    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">窗口退号</span>
        <span class="card-tip">默认查询当天“已挂号”患者；按姓名或病历号可查询历史记录</span>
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
        <el-table-column prop="regist_method" label="收费方式" width="90" align="center" />
        <el-table-column label="挂号费" width="90" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.regist_money) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" :type="stateTagType(scope.row.visit_state)">{{ stateText(scope.row.visit_state) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template slot-scope="scope">
            <el-button
              type="danger"
              size="mini"
              plain
              :disabled="scope.row.visit_state !== 1"
              @click="refund(scope.row)"
            >退号</el-button>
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
import { OUT_URL, formatTime, formatMoney, stateText, stateTagType } from '../../utils'

export default {
  name: 'RegistrationRecord',
  data () {
    return {
      loading: false,
      query: { case_number: '', real_name: '' },
      list: [],
      page: { nowPageNumber: 1, pageSize: 10, total: 0 }
    }
  },
  mounted () {
    this.loadList()
  },
  methods: {
    formatTime,
    formatMoney,
    stateText,
    stateTagType,
    loadList () {
      this.loading = true
      this.$http.get(OUT_URL + '/getRecordRefundPatient', {
        params: {
          case_number: this.query.case_number,
          real_name: this.query.real_name,
          nowPageNumber: this.page.nowPageNumber,
          pageSize: this.page.pageSize
        }
      }).then(resp => {
        const data = resp.data || {}
        this.list = data.list || []
        this.page.total = data.totalCount || 0
      }).catch(() => {
        this.$message.error('加载退号患者列表失败')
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
    refund (row) {
      this.$confirm('确定为患者 ' + row.real_name + '（病历号 ' + row.case_number + '）办理退号吗？', '退号确认', {
        confirmButtonText: '确认退号',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        return this.$http.get(OUT_URL + '/refundMedicalRecord', { params: { id: row.id } })
      }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error' || data.status === 'warning') {
          this.$message.warning(data.msg || '退号失败')
        } else {
          this.$message.success(data.msg || '退号成功')
        }
        this.loadList()
      }).catch(error => {
        if (error !== 'cancel' && error !== 'close') {
          this.$message.error('退号失败，请稍后重试')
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