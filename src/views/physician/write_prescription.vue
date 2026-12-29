<template>
  <div class="page-card">
    <physician-patient-bar :register-id="registerId" @change="onPatientChange" />

    <el-alert
      v-if="!registerId"
      title="请先在上方选择患者后再开设处方。"
      type="info"
      :closable="false"
      show-icon
      style="margin-bottom: 16px"
    />

    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">开设处方</span>
        <span class="card-tip">检索药品并录入用法用量；处方开立后需到挂号收费窗口缴费，再到药房取药</span>
      </div>

      <el-form :inline="true" :model="query" size="small" @submit.native.prevent>
        <el-form-item label="药品关键字">
          <el-input v-model.trim="query.keyword" placeholder="药品名称 / 编码 / 拼音" clearable style="width: 280px" @keyup.enter.native="searchDrugs" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" :loading="loading" @click="searchDrugs">查询药品</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="drugs" border stripe style="width: 100%" max-height="420">
        <el-table-column prop="drug_code" label="药品编码" width="140" show-overflow-tooltip />
        <el-table-column prop="drug_name" label="药品名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="drug_format" label="规格" width="140" show-overflow-tooltip />
        <el-table-column prop="drug_unit" label="单位" width="70" align="center" />
        <el-table-column label="单价" width="95" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.drug_price) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="110" align="center">
          <template slot-scope="scope">
            <el-button type="primary" size="mini" :disabled="!registerId" @click="openDialog(scope.row)">开立处方</el-button>
          </template>
        </el-table-column>
      </el-table>

      <template v-if="addedList.length">
        <el-divider content-position="left">本次已开立处方（{{ addedList.length }}）</el-divider>
        <el-table :data="addedList" border stripe size="small" style="width: 100%">
          <el-table-column prop="drug_code" label="药品编码" width="140" />
          <el-table-column prop="drug_name" label="药品名称" min-width="180" />
          <el-table-column prop="drug_format" label="规格" width="140" />
          <el-table-column prop="drug_number" label="数量" width="70" align="center" />
          <el-table-column prop="drug_usage" label="用法用量" min-width="180" />
          <el-table-column label="金额" width="95" align="right">
            <template slot-scope="scope">¥{{ formatMoney(Number(scope.row.drug_price || 0) * Number(scope.row.drug_number || 0)) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="90" align="center">
            <template>
              <el-tag size="mini" type="warning">已开立</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </el-card>

    <el-dialog title="开立处方" :visible.sync="dialogVisible" width="560px">
      <el-form :model="form" label-width="90px" size="small">
        <el-form-item label="药品名称">
          <div class="drug-name">{{ currentDrug.drug_name || '—' }}</div>
        </el-form-item>
        <el-form-item label="规格">
          <div>{{ currentDrug.drug_format || '—' }} / {{ currentDrug.drug_unit || '—' }}</div>
        </el-form-item>
        <el-form-item label="单价">
          <div>¥{{ formatMoney(currentDrug.drug_price) }}</div>
        </el-form-item>
        <el-form-item label="用法用量" required>
          <el-input v-model.trim="form.drug_usage" type="textarea" :rows="2" placeholder="如：口服，一次1片，一日3次" />
        </el-form-item>
        <el-form-item label="数量" required>
          <el-input-number v-model="form.drug_number" :min="1" :max="999" :step="1" step-strictly />
        </el-form-item>
        <el-form-item label="预计金额">
          <span class="total">¥{{ formatMoney(totalAmount) }}</span>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button size="small" @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" size="small" :loading="submitting" @click="confirmAdd">确认开立</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import PhysicianPatientBar from '../../components/PhysicianPatientBar.vue'
import physicianPage from '../../mixins/physician-page'
import { OUT_URL, formatMoney } from '../../utils'

export default {
  name: 'WritePrescription',
  components: { PhysicianPatientBar },
  mixins: [physicianPage],
  data () {
    return {
      query: { keyword: '' },
      drugs: [],
      loading: false,
      dialogVisible: false,
      currentDrug: {},
      form: { drug_usage: '', drug_number: 1 },
      submitting: false,
      addedList: []
    }
  },
  computed: {
    totalAmount () {
      return Number(this.currentDrug.drug_price || 0) * Number(this.form.drug_number || 0)
    }
  },
  mounted () {
    this.searchDrugs()
  },
  methods: {
    formatMoney,
    afterPatientChange () {
      this.addedList = []
    },
    searchDrugs () {
      this.loading = true
      const params = {}
      if (this.query.keyword) params.keyword = this.query.keyword
      this.$http.get(OUT_URL + '/searchDrug', { params }).then(resp => {
        this.drugs = resp.data || []
      }).catch(() => {
        this.$message.error('查询药品失败')
      }).finally(() => {
        this.loading = false
      })
    },
    openDialog (row) {
      if (!this.registerId) {
        this.$message.warning('请先选择患者')
        return
      }
      this.currentDrug = row
      this.form = { drug_usage: '口服，一日3次', drug_number: 1 }
      this.dialogVisible = true
    },
    confirmAdd () {
      if (!this.form.drug_usage || !this.form.drug_usage.trim()) {
        this.$message.warning('请填写用法用量')
        return
      }
      const number = Number(this.form.drug_number)
      if (!number || number <= 0) {
        this.$message.warning('数量必须大于 0')
        return
      }
      const payload = [{
        register_id: this.registerId,
        drug_id: this.currentDrug.id,
        drug_code: this.currentDrug.drug_code,
        drug_name: this.currentDrug.drug_name,
        drug_format: this.currentDrug.drug_format,
        drug_unit: this.currentDrug.drug_unit,
        drug_price: this.currentDrug.drug_price,
        drug_number: number,
        drug_usage: this.form.drug_usage.trim()
      }]
      this.submitting = true
      this.$http.post(OUT_URL + '/addPrescription', payload, {
        headers: { 'Content-Type': 'application/json' }
      }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error' || data.status === 'warning') {
          this.$message.warning(data.msg || '开立处方失败')
          return
        }
        this.$message.success(data.msg || '处方开立成功')
        this.addedList.push(Object.assign({}, payload[0]))
        this.dialogVisible = false
      }).catch(() => {
        this.$message.error('开立处方失败，请稍后重试')
      }).finally(() => {
        this.submitting = false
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
.drug-name {
  font-weight: bold;
  color: #303133;
}
.total {
  color: #f56c6c;
  font-weight: bold;
  font-size: 16px;
}
</style>