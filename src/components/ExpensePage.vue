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
          <el-button icon="el-icon-refresh" :disabled="!registMap || !registMap.id" @click="refreshNow">刷新</el-button>
          <el-button icon="el-icon-refresh-left" @click="handleReset">重置</el-button>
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
        ref="requestTable"
        v-loading="loading"
        :data="requestList"
        border
        stripe
        max-height="450"
        :empty-text="emptyText"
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
        <div class="footer-summary">
          <span>已选择 <b>{{ multipleSelection.length }}</b> 项，合计：
            <span class="total-amount">¥{{ selectedAmount.toFixed(2) }}</span>
          </span>
          <span class="sync-tip"><i class="el-icon-refresh"></i> 每 3 秒自动同步最新单据</span>
        </div>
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
      multipleSelection: [],
      pollTimer: null,
      activeQuery: null,
      lastSignature: ''
    }
  },
  computed: {
    title () {
      if (this.mode === 'charge') return '门诊收费'
      if (this.mode === 'refund') return '门诊退费'
      return '费用记录查询'
    },
    tip () {
      if (this.mode === 'charge') return '查询患者已开立且尚未缴费的检查、检验、处置和药品项目；列表自动同步，勾选后点击“缴费”'
      if (this.mode === 'refund') return '查询已缴费且尚未执行的项目，可勾选办理退费'
      return '按患者查询全部历史与当前费用项目及状态'
    },
    emptyText () {
      if (this.mode === 'charge') return '当前患者暂无待缴费项目；医生开立申请或处方后会自动出现在这里'
      if (this.mode === 'refund') return '当前患者暂无可退费项目'
      return '暂无费用记录'
    },
    searchUrl () {
      if (this.mode === 'charge') return '/searchExpenseChargePatient'
      if (this.mode === 'refund') return '/searchExpenseRefundPatient'
      return '/searchAllPricePatient'
    },
    actionText () {
      return this.mode === 'charge' ? '缴费' : '退费'
    },
    totalAmount () {
      return this.requestList.reduce((sum, row) => sum + this.rowAmount(row), 0)
    },
    selectedAmount () {
      return this.multipleSelection.reduce((sum, row) => sum + this.rowAmount(row), 0)
    }
  },
  mounted () {
    window.addEventListener('focus', this.refreshOnFocus)
  },
  beforeDestroy () {
    this.stopPolling()
    window.removeEventListener('focus', this.refreshOnFocus)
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
    searchPatient (silent) {
      const isSilent = silent === true
      if (!isSilent && !this.query.case_number && !this.query.real_name) {
        this.$message.warning('请输入病历号或患者姓名')
        return
      }
      const params = isSilent && this.activeQuery
        ? this.activeQuery
        : { case_number: this.query.case_number, real_name: this.query.real_name }
      if (!params.case_number && !params.real_name) return
      if (!isSilent) {
        this.loading = true
        this.activeQuery = { case_number: params.case_number, real_name: params.real_name }
      }
      this.$http.get(OUT_URL + this.searchUrl, { params }).then(resp => {
        const data = resp.data || {}
        const registMap = data.registMap || {}
        const requestList = data.requestList || []
        const signature = String(registMap.id || '') + '|' + requestList.map(row =>
          [row.item_type, row.id, row.item_state, row.item_price, row.item_number].join(':')
        ).join(',')
        if (isSilent && signature === this.lastSignature) return
        this.lastSignature = signature
        this.registMap = registMap
        this.requestList = requestList
        this.multipleSelection = []
        if (!registMap.id) {
          this.stopPolling()
          if (!isSilent) this.$message.info('未查询到该患者的挂号记录')
          return
        }
        if (this.mode === 'charge' && requestList.length > 0) {
          this.$nextTick(() => {
            if (this.$refs.requestTable) this.$refs.requestTable.toggleAllSelection()
          })
        }
        if (!isSilent) this.startPolling()
      }).catch(() => {
        if (!isSilent) this.$message.error('查询患者费用失败，请确认 8092 后端已启动')
      }).finally(() => {
        if (!isSilent) this.loading = false
      })
    },
    refreshNow () {
      if (!this.activeQuery) {
        this.searchPatient(false)
        return
      }
      this.searchPatient(true)
    },
    startPolling () {
      this.stopPolling()
      this.pollTimer = setInterval(() => {
        if (this.activeQuery) this.searchPatient(true)
      }, 3000)
    },
    stopPolling () {
      if (this.pollTimer) {
        clearInterval(this.pollTimer)
        this.pollTimer = null
      }
    },
    refreshOnFocus () {
      if (this.activeQuery) this.searchPatient(true)
    },
    handleReset () {
      this.stopPolling()
      this.activeQuery = null
      this.lastSignature = ''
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
  position: sticky;
  bottom: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 16px;
  padding: 12px 16px;
  background: #ffffff;
  border: 1px solid #d6e7ee;
  border-radius: 8px;
  box-shadow: 0 -4px 16px rgba(63, 127, 153, 0.08);
  font-size: 14px;
  color: #48616d;
}
.footer-summary {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sync-tip {
  color: #8aa0ab;
  font-size: 12px;
}
.sync-tip i {
  margin-right: 3px;
  color: #5d9db7;
}
.footer-bar .el-button {
  min-width: 130px;
  font-weight: 600;
}
</style>