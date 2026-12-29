<template>
  <div class="page-card">
    <physician-patient-bar :register-id="registerId" @change="onPatientChange" />

    <el-card v-loading="loading" shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">门诊确诊</span>
        <span class="card-tip">在病历首页基础上填写最终诊断结果与处理意见</span>
      </div>

      <el-alert
        v-if="!registerId"
        title="请先在上方选择患者。"
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 16px"
      />

      <el-empty v-else-if="!hasRecord && !loading" description="该患者还没有病历首页，请先完成病历首页填写">
        <el-button type="primary" @click="$router.push({ path: '/home_medical_record', query: { register_id: registerId, name: patientName } })">
          去填写病历首页
        </el-button>
      </el-empty>

      <el-form v-else-if="hasRecord" :model="form" label-width="110px" size="small">
        <el-divider content-position="left">病历摘要</el-divider>
        <div class="summary-grid">
          <div><b>主诉：</b>{{ summary.readme || '—' }}</div>
          <div><b>现病史：</b>{{ summary.present || '—' }}</div>
          <div><b>既往史：</b>{{ summary.history || '—' }}</div>
          <div><b>过敏史：</b>{{ summary.allergy || '—' }}</div>
          <div><b>体格检查：</b>{{ summary.physique || '—' }}</div>
          <div><b>检查/检验建议：</b>{{ summary.proposal || '—' }}</div>
          <div><b>注意事项：</b>{{ summary.careful || '—' }}</div>
          <div class="full-row">
            <b>已选疾病：</b>
            <template v-if="diseases.length">
              <el-tag v-for="d in diseases" :key="d.id" size="small" style="margin-right: 6px">{{ d.disease_name }}</el-tag>
            </template>
            <span v-else>—</span>
          </div>
        </div>

        <el-divider content-position="left">确诊与处理</el-divider>
        <el-form-item label="诊断结果">
          <el-input v-model="form.diagnosis" type="textarea" :rows="4" placeholder="请输入确诊结果" />
        </el-form-item>
        <el-form-item label="处理意见">
          <el-input v-model="form.cure" type="textarea" :rows="4" placeholder="请输入处理意见（治疗、用药、复诊建议等）" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="saving" icon="el-icon-check" @click="save">保存诊断</el-button>
          <el-button @click="loadRecord">重新加载</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import qs from 'qs'
import PhysicianPatientBar from '../../components/PhysicianPatientBar.vue'
import physicianPage from '../../mixins/physician-page'
import { OUT_URL } from '../../utils'

export default {
  name: 'OutpatientDiagnosis',
  components: { PhysicianPatientBar },
  mixins: [physicianPage],
  data () {
    return {
      loading: false,
      saving: false,
      hasRecord: false,
      summary: {},
      diseases: [],
      form: {
        diagnosis: '',
        cure: ''
      }
    }
  },
  mounted () {
    this.loadRecord()
  },
  methods: {
    afterPatientChange () {
      this.loadRecord()
    },
    reset () {
      this.hasRecord = false
      this.summary = {}
      this.diseases = []
      this.form = { diagnosis: '', cure: '' }
    },
    loadRecord () {
      if (!this.registerId) {
        this.reset()
        return
      }
      this.loading = true
      this.$http.get(OUT_URL + '/getHomeMedicalRecord', { params: { register_id: this.registerId } }).then(resp => {
        const data = resp.data
        if (data && data.id) {
          this.hasRecord = true
          this.summary = data
          this.diseases = data.diseases || []
          this.form = {
            diagnosis: data.diagnosis || '',
            cure: data.cure || ''
          }
        } else {
          this.reset()
        }
      }).catch(() => {
        this.$message.error('加载病历信息失败')
      }).finally(() => {
        this.loading = false
      })
    },
    save () {
      if (!this.form.diagnosis || !this.form.diagnosis.trim()) {
        this.$message.warning('请填写诊断结果')
        return
      }
      this.saving = true
      const payload = {
        register_id: this.registerId,
        diagnosis: this.form.diagnosis,
        cure: this.form.cure
      }
      this.$http.post(OUT_URL + '/addOutpatientDiagnosis', qs.stringify(payload), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error' || data.status === 'warning') {
          this.$message.warning(data.msg || '保存失败')
        } else {
          this.$message.success(data.msg || '保存成功')
          this.loadRecord()
        }
      }).catch(() => {
        this.$message.error('保存诊断失败')
      }).finally(() => {
        this.saving = false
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
.summary-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px 24px;
  background: #fafafa;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 14px 16px;
  font-size: 13px;
  color: #606266;
  line-height: 1.7;
}
.summary-grid .full-row {
  grid-column: 1 / -1;
}
</style>