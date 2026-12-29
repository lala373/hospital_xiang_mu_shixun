<template>
  <div class="page-card">
    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">药库查询</span>
        <span class="card-tip">按药品名称、编码、助记码模糊检索</span>
      </div>

      <el-form :inline="true" :model="query" size="small" class="search-form">
        <el-form-item label="药品名称">
          <el-input v-model="query.drug_name" placeholder="请输入药品名称" clearable @keyup.enter.native="handleSearch" />
        </el-form-item>
        <el-form-item label="药品编码">
          <el-input v-model="query.drug_code" placeholder="请输入药品编码" clearable @keyup.enter.native="handleSearch" />
        </el-form-item>
        <el-form-item label="助记码">
          <el-input v-model="query.mnemonic_code" placeholder="请输入助记码" clearable @keyup.enter.native="handleSearch" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="drugList" border stripe style="width: 100%">
        <el-table-column prop="drug_code" label="药品编码" width="155" />
        <el-table-column prop="drug_name" label="药品名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="drug_format" label="规格" width="150" show-overflow-tooltip />
        <el-table-column prop="drug_unit" label="单位" width="65" align="center" />
        <el-table-column prop="manufacturer" label="生产厂家" min-width="200" show-overflow-tooltip />
        <el-table-column prop="drug_dosage" label="剂型" width="85" align="center" />
        <el-table-column prop="drug_type" label="类型" width="80" align="center" />
        <el-table-column prop="drug_price" label="价格" width="90" align="right" />
        <el-table-column prop="mnemonic_code" label="助记码" width="180" show-overflow-tooltip />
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
import { DRUG_URL } from '../../utils'
export default {
  name: 'DrugStorage',
  data () {
    return {
      loading: false,
      query: { drug_name: '', drug_code: '', mnemonic_code: '' },
      drugList: [],
      page: { nowPageNumber: 1, pageSize: 10, total: 0 }
    }
  },
  mounted () {
    this.loadList()
  },
  methods: {
    loadList () {
      this.loading = true
      this.$http.get(DRUG_URL + '/getDrugInfo', {
        params: {
          drug_name: this.query.drug_name,
          drug_code: this.query.drug_code,
          mnemonic_code: this.query.mnemonic_code,
          nowPageNumber: this.page.nowPageNumber,
          pageSize: this.page.pageSize
        }
      }).then(resp => {
        const data = resp.data || {}
        this.drugList = data.list || []
        this.page.total = data.totalCount || 0
      }).catch(() => {
        this.$message.error('加载药库数据失败，请确认 8091 后端已启动')
      }).finally(() => {
        this.loading = false
      })
    },
    handleSearch () {
      this.page.nowPageNumber = 1
      this.loadList()
    },
    handleReset () {
      this.query = { drug_name: '', drug_code: '', mnemonic_code: '' }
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