<template>
  <div class="page-card">
    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">{{ title }}</span>
        <span class="card-tip">{{ tip }}</span>
      </div>

      <el-form :inline="true" :model="query" size="small" class="search-form">
        <el-form-item label="病历号">
          <el-input v-model.trim="query.case_number" placeholder="请输入病历号" clearable @keyup.enter.native="searchPatient" />
        </el-form-item>
        <el-form-item label="患者姓名">
          <el-input v-model.trim="query.real_name" placeholder="请输入患者姓名" clearable @keyup.enter.native="searchPatient" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="searchPatient">查询患者</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <div v-if="registMap && registMap.id" class="patient-info">
        <span><b>患者：</b>{{ registMap.real_name || '-' }}</span>
        <span><b>病历号：</b>{{ registMap.case_number || '-' }}</span>
        <span><b>性别：</b>{{ registMap.gender || '-' }}</span>
        <span><b>年龄：</b>{{ registMap.age != null ? registMap.age + (registMap.age_type || '岁') : '-' }}</span>
        <span><b>就诊科室：</b>{{ registMap.dept_name || '-' }}</span>
        <span><b>接诊医生：</b>{{ registMap.employee_name || '-' }}</span>
        <span><b>挂号费：</b>¥{{ formatMoney(registMap.regist_money) }}</span>
      </div>

      <el-table
        v-loading="loading"
        :data="requestList"
        border
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column v-if="mode !== 'all'" type="selection" width="50" align="center" />
        <el-table-column prop="item_type" label="项目类型" width="90" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" effect="plain">{{ scope.row.item_type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="item_code" label="项目编码" min-width="150" show-overflow-tooltip />
        <el-table-column prop="item_name" label="项目名称" min-width="210" show-overflow-tooltip />
        <el-table-column prop="item_format" label="规格" width="130" show-overflow-tooltip />
        <el-table-column prop="item_price" label="单价" width="85" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.item_price) }}</template>
        </el-table-column>
        <el-table-column label="数量" width="70" align="center">
          <template slot-scope="scope">{{ scope.row.item_type === '药品' ? scope.row.item_number : 1 }}</template>
        </el-table-column>
        <el-table-column label="金额" width="95" align="right">
          <template slot-scope="scope">¥{{ rowAmount(scope.row).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="item_state" label="状态" width="90" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" :type="orderStateTag(scope.row.item_state)">{{ scope.row.item_state }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="开立时间" width="160" align="center">
          <template slot-scope="scope">{{ formatTime(scope.row.item_create_time) }}</template>
        </el-table-column>
      </el-table>

      <div v-if="registMap && registMap.id && mode === 'all'" class="total-bar">
        共 {{ requestList.length }} 个项目，合计：
        <span class="total-amount">¥{{ totalAmount.toFixed(2) }}</span>
      </div>

      <div v-if="mode !== 'all'" class="footer-bar">
        <span>已选择 <b>{{ multipleSelection.length }}</b> 项，合计：
          <span class="total-amount">¥{{ selectedAmount.toFixed(2) }}</span>
        </span>
        <el-button
          :type="mode === 'charge' ? 'primary' : 'warning'"
          :loading="actionLoading"
          :disabled="multipleSelection.length === 0"
          @click="handleAction"
        >
          {{ actionText }}（{{ multipleSelection.length }}）
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script>
import { OUT_URL, formatTime, formatMoney, orderStateTag } from '../utils'

export default {
  name: 'ExpensePage',
  props: {
    mode: {
      type: String,
      default: 'charge'
    }
  },
  data () {
    return {
      loading: false,
      actionLoading: false,
      query: {
        case_number: '',
        real_name: ''
      },
      registMap: {},
      requestList: [],
      multipleSelection: []
    }
  },
  computed: {
    title () {
      if (this.mode === 'charge') return '门诊收费'
      if (this.mode === 'refund') return '门诊退费'
      return '费用记录查询'
    },
    tip () {
      if (this.mode === 'charge') return '查询患者已开立且尚未缴费的检查、检验、处置和药品项目'
      if (this.mode === 'refund') return '查询已缴费且尚未执行的项目，可勾选办理退费'
      return '按患者查询全部历史与当前费用项目及状态'
    },
    searchUrl () {
      if (this.mode === 'charge') return '/searchExpenseChargePatient'
      if (this.mode === 'refund') return '/searchExpenseRefundPatient'
      return '/searchAllPricePatient'
    },
    actionText () {
      return this.mode === 'charge' ? '收费' : '退费'
    },
    totalAmount () {
      return this.requestList.reduce((sum, row) => sum + this.rowAmount(row), 0)
    },
    selectedAmount () {
      return this.multipleSelection.reduce((sum, row) => sum + this.rowAmount(row), 0)
    }
  },
  methods: {
    formatTime,
    formatMoney,
    orderStateTag,
    rowAmount (row) {
      const price = Number(row.item_price) || 0
      const number = row.item_type === '药品' ? (Number(row.item_number) || 0) : 1
      return price * number
    },
    searchPatient () {
      if (!this.query.case_number && !this.query.real_name) {
        this.$message.warning('请输入病历号或患者姓名')
        return
      }
      this.loading = true
      this.$http.get(OUT_URL + this.searchUrl, {
        params: {
          case_number: this.query.case_number,
          real_name: this.query.real_name
        }
      }).then(resp => {
        const data = resp.data || {}
        this.registMap = data.registMap || {}
        this.requestList = data.requestList || []
        this.multipleSelection = []
        if (!this.registMap.id) {
          this.$message.info('未查询到该患者的挂号记录')
        }
      }).catch(() => {
        this.$message.error('查询患者费用失败，请确认 8092 后端已启动')
      }).finally(() => {
        this.loading = false
      })
    },
    handleReset () {
      this.query = { case_number: '', real_name: '' }
      this.registMap = {}
      this.requestList = []
      this.multipleSelection = []
    },
    handleSelectionChange (rows) {
      this.multipleSelection = rows
    },
    handleAction () {
      if (this.multipleSelection.length === 0) {
        this.$message.warning('请先勾选需要操作的项目')
        return
      }
      const actionName = this.actionText
      const payload = this.multipleSelection.map(row => ({ id: row.id, item_type: row.item_type }))
      this.$confirm('确定要' + actionName + '选中的 ' + payload.length + ' 个项目吗？', actionName + '确认', {
        confirmButtonText: '确认' + actionName,
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.actionLoading = true
        const url = this.mode === 'charge' ? '/expenseCharge' : '/expenseRefund'
        return this.$http.post(OUT_URL + url, payload, {
          headers: { 'Content-Type': 'application/json' }
        })
      }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error') {
          this.$message.error(data.msg || actionName + '失败')
        } else {
          this.$message.success(data.msg || actionName + '成功')
          this.searchPatient()
        }
      }).catch(error => {
        if (error !== 'cancel' && error !== 'close') {
          this.$message.error(actionName + '失败，请稍后重试')
        }
      }).finally(() => {
        this.actionLoading = false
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
.patient-info {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 28px;
  background: #f5f9ff;
  border: 1px solid #d9ecff;
  border-radius: 4px;
  padding: 12px 16px;
  margin-bottom: 16px;
  color: #606266;
  font-size: 14px;
}
.total-bar {
  text-align: right;
  margin-top: 14px;
  font-size: 14px;
  color: #606266;
}
.total-amount {
  color: #f56c6c;
  font-weight: bold;
  font-size: 16px;
}
.footer-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding: 12px 16px;
  background: #fafafa;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  font-size: 14px;
  color: #606266;
}
</style>