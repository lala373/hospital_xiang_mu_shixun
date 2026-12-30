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
        <span class="card-tip">检索药品并录入用法用量；最新添加的药品优先显示，处方提交后立即同步挂号收费窗口</span>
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

      <template v-if="registerId">
        <div class="existing-header">
          <div class="existing-title">当前患者已开立处方（{{ addedList.length }}）</div>
          <span class="existing-tip">每 4 秒自动刷新；缴费后可到药房取药</span>
          <el-button size="mini" icon="el-icon-refresh" :loading="existingLoading" style="margin-left: auto" @click="loadExisting(false)">刷新</el-button>
        </div>
        <el-table v-loading="existingLoading" :data="addedList" border stripe size="small" style="width: 100%" max-height="260" empty-text="当前患者暂无处方，可在上方检索药品后开立">
          <el-table-column prop="drug_code" label="药品编码" width="140" show-overflow-tooltip />
          <el-table-column prop="drug_name" label="药品名称" min-width="180" show-overflow-tooltip />
          <el-table-column prop="drug_format" label="规格" width="130" show-overflow-tooltip />
          <el-table-column prop="drug_number" label="数量" width="70" align="center" />
          <el-table-column prop="drug_usage" label="用法用量" min-width="180" show-overflow-tooltip />
          <el-table-column label="金额" width="95" align="right">
            <template slot-scope="scope">¥{{ formatMoney(Number(scope.row.drug_price || 0) * Number(scope.row.drug_number || 0)) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="95" align="center">
            <template slot-scope="scope">
              <el-tag size="mini" :type="orderStateTag(scope.row.drug_state)">{{ scope.row.drug_state }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="开立时间" width="155" align="center">
            <template slot-scope="scope">{{ formatTime(scope.row.creation_time) }}</template>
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
import { OUT_URL, formatMoney, formatTime, orderStateTag } from '../../utils'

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
      addedList: [],
      existingLoading: false,
      existingSignature: '',
      pollTimer: null
    }
  },
  computed: {
    totalAmount () {
      return Number(this.currentDrug.drug_price || 0) * Number(this.form.drug_number || 0)
    }
  },
  mounted () {
    this.searchDrugs()
    this.loadExisting(true)
    this.pollTimer = setInterval(() => {
      if (this.registerId && document.visibilityState !== 'hidden') {
        this.loadExisting(true)
      }
    }, 4000)
    window.addEventListener('focus', this.refreshOnFocus)
  },
  beforeDestroy () {
    if (this.pollTimer) {
      clearInterval(this.pollTimer)
      this.pollTimer = null
    }
    window.removeEventListener('focus', this.refreshOnFocus)
  },
  methods: {
    formatMoney,
    formatTime,
    orderStateTag,
    afterPatientChange () {
      this.loadExisting(false)
    },
    refreshOnFocus () {
      if (this.registerId) this.loadExisting(true)
    },
    loadExisting (silent) {
      if (!this.registerId) {
        this.addedList = []
        this.existingSignature = ''
        return
      }
      if (silent !== true) this.existingLoading = true
      this.$http.get(OUT_URL + '/getPatientItemByDrug', { params: { register_id: this.registerId } }).then(resp => {
        const rows = resp.data || []
        const signature = rows.map(row => [row.id, row.item_state, row.item_number, row.item_name].join(':')).join(',')
        if (silent === true && signature === this.existingSignature) return
        this.existingSignature = signature
        this.addedList = rows.map(row => ({
          id: row.id,
          drug_code: row.item_code,
          drug_name: row.item_name,
          drug_format: row.item_format,
          drug_unit: row.drug_unit,
          drug_price: row.item_price,
          drug_number: row.item_number,
          drug_usage: row.drug_usage,
          drug_state: row.item_state,
          creation_time: row.item_create_time
        }))
      }).catch(() => {
        if (silent !== true) this.$message.error('加载当前患者处方失败')
      }).finally(() => {
        if (silent !== true) this.existingLoading = false
      })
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
        this.$message.success((data.msg || '处方开立成功') + '，已同步到挂号收费窗口')
        this.dialogVisible = false
        this.loadExisting(false)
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
.existing-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0 10px;
}
.existing-title {
  position: relative;
  padding-left: 12px;
  color: #274450;
  font-size: 14px;
  font-weight: 600;
}
.existing-title::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 0;
  width: 3px;
  height: 14px;
  border-radius: 3px;
  background: linear-gradient(180deg, #6ca8c0 0%, #8aaf9f 100%);
  transform: translateY(-50%);
}
.existing-tip {
  color: #8aa0ab;
  font-size: 12px;
}
</style>