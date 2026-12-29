<template>
  <div class="page-card">
    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">门诊退药</span>
        <span class="card-tip">查询当天已经发药的患者并办理退药</span>
      </div>

      <el-form :inline="true" :model="query" class="search-form" size="small">
        <el-form-item label="病历号">
          <el-input v-model="query.case_number" placeholder="请输入病历号" clearable @keyup.enter.native="handleSearch" />
        </el-form-item>
        <el-form-item label="患者姓名">
          <el-input v-model="query.real_name" placeholder="请输入姓名" clearable @keyup.enter.native="handleSearch" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="patientList" border stripe style="width: 100%">
        <el-table-column prop="case_number" label="病历号" width="130" />
        <el-table-column prop="real_name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="70" align="center" />
        <el-table-column prop="age" label="年龄" width="70" align="center" />
        <el-table-column prop="card_number" label="就诊卡号" min-width="170" />
        <el-table-column prop="visit_date" label="就诊时间" min-width="170" :formatter="formatTime" />
        <el-table-column prop="noon" label="午别" width="80" align="center" />
        <el-table-column prop="regist_money" label="挂号费" width="90" align="right" />
        <el-table-column label="操作" width="110" align="center">
          <template slot-scope="scope">
            <el-button type="warning" size="mini" @click.stop="openDetail(scope.row)">退药</el-button>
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

    <el-dialog
      :title="'退药明细 - ' + (currentPatient.real_name || '')"
      :visible.sync="dialogVisible"
      width="1120px"
      @closed="detailList = []"
    >
      <el-alert
        title="请勾选需要退回的药品，确认后处方状态将由“已发药”变为“已退药”。"
        type="warning"
        :closable="false"
        show-icon
        style="margin-bottom: 14px"
      />
      <el-table
        ref="detailTable"
        v-loading="detailLoading"
        :data="detailList"
        border
        stripe
        @selection-change="handleDetailSelection"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column prop="item_code" label="药品编码" width="150" />
        <el-table-column prop="item_name" label="药品名称" min-width="170" show-overflow-tooltip />
        <el-table-column prop="item_format" label="规格" width="140" show-overflow-tooltip />
        <el-table-column prop="drug_unit" label="单位" width="65" align="center" />
        <el-table-column prop="manufacturer" label="生产厂家" min-width="180" show-overflow-tooltip />
        <el-table-column prop="item_price" label="单价" width="85" align="right" />
        <el-table-column prop="item_number" label="数量" width="75" align="center" />
        <el-table-column prop="item_state" label="状态" width="90" align="center" />
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="warning" :loading="refundLoading" :disabled="detailSelection.length === 0" @click="confirmRefund">
          确认退药（{{ detailSelection.length }}）
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { DRUG_URL } from '../../utils'
export default {
  name: 'RefundMedicine',
  data () {
    return {
      loading: false,
      detailLoading: false,
      refundLoading: false,
      query: { case_number: '', real_name: '' },
      patientList: [],
      page: { nowPageNumber: 1, pageSize: 10, total: 0 },
      dialogVisible: false,
      currentPatient: {},
      detailList: [],
      detailSelection: []
    }
  },
  mounted () {
    this.loadList()
  },
  methods: {
    formatTime (row, column, cellValue) {
      if (!cellValue) return ''
      return String(cellValue).replace('T', ' ').substring(0, 19)
    },
    loadList () {
      this.loading = true
      this.$http.get(DRUG_URL + '/getGivePricePatient', {
        params: {
          case_number: this.query.case_number,
          real_name: this.query.real_name,
          nowPageNumber: this.page.nowPageNumber,
          pageSize: this.page.pageSize
        }
      }).then(resp => {
        const data = resp.data || {}
        this.patientList = data.list || []
        this.page.total = data.totalCount || 0
      }).catch(() => {
        this.$message.error('加载已发药患者失败，请确认 8091 后端已启动')
      }).finally(() => {
        this.loading = false
      })
    },
    handleSearch () {
      this.page.nowPageNumber = 1
      this.loadList()
    },
    handleReset () {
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
    openDetail (row) {
      this.currentPatient = row
      this.detailList = []
      this.detailSelection = []
      this.dialogVisible = true
      this.loadDetail(row.id)
    },
    loadDetail (registerId, silentEmpty) {
      this.detailLoading = true
      return this.$http.get(DRUG_URL + '/getGivePatientDrug', {
        params: { id: registerId }
      }).then(resp => {
        this.detailList = resp.data || []
        if (this.detailList.length === 0) {
          this.dialogVisible = false
          if (!silentEmpty) {
            this.$message.info('该患者没有已发药明细')
          }
        }
      }).catch(() => {
        this.$message.error('加载退药明细失败')
      }).finally(() => {
        this.detailLoading = false
      })
    },
    handleDetailSelection (rows) {
      this.detailSelection = rows
    },
    confirmRefund () {
      if (this.detailSelection.length === 0) {
        this.$message.warning('请先勾选需要退回的药品')
        return
      }
      this.$confirm('确定为患者 ' + (this.currentPatient.real_name || '') + ' 退回选中的 ' + this.detailSelection.length + ' 项药品吗？', '退药确认', {
        confirmButtonText: '确认退药',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.refundLoading = true
        const tasks = this.detailSelection.map(item => {
          return this.$http.get(DRUG_URL + '/refundPatientDrugs', { params: { id: item.id } })
        })
        return Promise.all(tasks)
      }).then(() => {
        this.$message.success('退药成功')
        this.loadList()
        return this.loadDetail(this.currentPatient.id, true)
      }).catch(error => {
        if (error !== 'cancel' && error !== 'close') {
          this.$message.error('退药失败，请稍后重试')
        }
      }).finally(() => {
        this.refundLoading = false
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