<template>
  <div class="page-card">
    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">药房交易记录</span>
        <span class="card-tip">按患者、处方状态和开方日期查询药品开立、缴费、发药、退药记录</span>
      </div>

      <el-form :inline="true" :model="query" size="small" class="search-form">
        <el-form-item label="病历号">
          <el-input v-model.trim="query.case_number" placeholder="请输入病历号" clearable style="width: 150px" @keyup.enter.native="search" />
        </el-form-item>
        <el-form-item label="患者姓名">
          <el-input v-model.trim="query.real_name" placeholder="请输入姓名" clearable style="width: 140px" @keyup.enter.native="search" />
        </el-form-item>
        <el-form-item label="处方状态">
          <el-select v-model="query.drug_state" placeholder="全部状态" clearable style="width: 130px">
            <el-option v-for="item in stateOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="开方日期">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            value-format="yyyy-MM-dd"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 250px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
          <el-button icon="el-icon-refresh" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="list" border stripe style="width: 100%">
        <el-table-column prop="case_number" label="病历号" width="115" />
        <el-table-column prop="real_name" label="姓名" width="90" />
        <el-table-column label="就诊日期" width="110" align="center">
          <template slot-scope="scope">{{ formatDate(scope.row.visit_date) }}</template>
        </el-table-column>
        <el-table-column prop="drug_code" label="药品编码" width="130" show-overflow-tooltip />
        <el-table-column prop="drug_name" label="药品名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="drug_format" label="规格" width="130" show-overflow-tooltip />
        <el-table-column label="单价" width="85" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.drug_price) }}</template>
        </el-table-column>
        <el-table-column prop="drug_number" label="数量" width="65" align="center" />
        <el-table-column prop="drug_usage" label="用法用量" min-width="160" show-overflow-tooltip />
        <el-table-column label="开方时间" width="160" align="center">
          <template slot-scope="scope">{{ formatTime(scope.row.creation_time) }}</template>
        </el-table-column>
        <el-table-column label="金额" width="95" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.total_amount) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="90" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" :type="drugStateTag(scope.row.drug_state)">{{ drugStateText(scope.row.drug_state) }}</el-tag>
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
import { DRUG_URL, formatTime, formatMoney } from '../../utils'

export default {
  name: 'TranHistory',
  data () {
    return {
      loading: false,
      query: { case_number: '', real_name: '', drug_state: '' },
      dateRange: null,
      stateOptions: [
        { value: '1', label: '已开立' },
        { value: '2', label: '已缴费' },
        { value: '3', label: '已发药' },
        { value: '4', label: '已退药' },
        { value: '5', label: '已退费' }
      ],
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
    formatDate (value) {
      if (!value) return '—'
      return String(value).substring(0, 10)
    },
    drugStateText (state) {
      const map = { 1: '已开立', 2: '已缴费', 3: '已发药', 4: '已退药', 5: '已退费' }
      return map[Number(state)] || '未知'
    },
    drugStateTag (state) {
      const map = { 1: 'warning', 2: '', 3: 'success', 4: 'danger', 5: 'danger' }
      return map[Number(state)] || 'info'
    },
    loadList () {
      this.loading = true
      const params = {
        case_number: this.query.case_number,
        real_name: this.query.real_name,
        drug_state: this.query.drug_state,
        nowPageNumber: this.page.nowPageNumber,
        pageSize: this.page.pageSize
      }
      if (this.dateRange && this.dateRange.length === 2) {
        params.start_date = this.dateRange[0]
        params.end_date = this.dateRange[1]
      }
      this.$http.get(DRUG_URL + '/getTranHistory', { params }).then(resp => {
        const data = resp.data || {}
        this.list = data.list || []
        this.page.total = data.totalCount || 0
      }).catch(() => {
        this.$message.error('加载药房交易记录失败，请确认 8091 药房服务已启动')
      }).finally(() => {
        this.loading = false
      })
    },
    search () {
      this.page.nowPageNumber = 1
      this.loadList()
    },
    reset () {
      this.query = { case_number: '', real_name: '', drug_state: '' }
      this.dateRange = null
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