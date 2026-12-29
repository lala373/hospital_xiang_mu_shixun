<template>
  <div class="page-card">
    <physician-patient-bar :register-id="registerId" @change="onPatientChange" />

    <el-alert
      v-if="!registerId"
      title="请先在上方选择患者；新患者可先在“患者查看”页接诊。"
      type="info"
      :closable="false"
      show-icon
      style="margin-bottom: 16px"
    />

    <el-card v-loading="loadingRecord" shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">医生诊疗 · 病历首页</span>
        <span class="card-tip">填写主诉、病史、体格检查等病历内容，并选择初步诊断疾病</span>
        <el-button v-if="registerId" type="text" style="margin-left: auto" @click="$router.push({ path: '/outpatient_diagnosis', query: { register_id: registerId, name: patientName } })">
          前往门诊确诊
        </el-button>
      </div>

      <el-form :model="form" label-width="120px" size="small" :disabled="!registerId">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="主诉">
              <el-input v-model="form.readme" type="textarea" :rows="2" placeholder="患者主要症状及持续时间" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="现病史">
              <el-input v-model="form.present" type="textarea" :rows="2" placeholder="现病史" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="现病治疗情况">
              <el-input v-model="form.present_treat" type="textarea" :rows="2" placeholder="现病治疗情况" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="既往史">
              <el-input v-model="form.history" type="textarea" :rows="2" placeholder="既往史" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="过敏史">
              <el-input v-model="form.allergy" type="textarea" :rows="2" placeholder="过敏史" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="体格检查">
              <el-input v-model="form.physique" type="textarea" :rows="2" placeholder="体温、脉搏、血压等体格检查结果" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="检查/检验建议">
              <el-input v-model="form.proposal" type="textarea" :rows="2" placeholder="检查/检验建议" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="注意事项">
              <el-input v-model="form.careful" type="textarea" :rows="2" placeholder="医嘱注意事项" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="初步诊断疾病">
          <div class="disease-box">
            <el-tag
              v-for="(item, index) in selectedDiseases"
              :key="item.id"
              closable
              style="margin: 0 8px 8px 0"
              @close="removeDisease(index)"
            >
              {{ item.disease_name }}<span v-if="item.diseaseICD">（{{ item.diseaseICD }}）</span>
            </el-tag>
            <span v-if="selectedDiseases.length === 0" class="placeholder">暂未选择疾病</span>
            <el-button type="primary" plain size="mini" icon="el-icon-plus" :disabled="!registerId" @click="openDiseaseDialog">选择疾病</el-button>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="saving" :disabled="!registerId" icon="el-icon-check" @click="save">保存病历首页</el-button>
          <el-button :disabled="!registerId" @click="loadRecord">重新加载</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-dialog title="选择疾病" :visible.sync="diseaseDialogVisible" width="760px">
      <el-form :inline="true" size="small" @submit.native.prevent>
        <el-form-item label="关键字">
          <el-input v-model.trim="diseaseKeyword" placeholder="疾病名称 / 编码 / ICD" clearable style="width: 300px" @keyup.enter.native="searchDiseases" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="searchDiseases">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="diseaseLoading" :data="diseaseList" border stripe max-height="380">
        <el-table-column prop="disease_code" label="疾病编码" min-width="150" show-overflow-tooltip />
        <el-table-column prop="disease_name" label="疾病名称" min-width="240" show-overflow-tooltip />
        <el-table-column prop="diseaseICD" label="ICD 编码" width="110" show-overflow-tooltip />
        <el-table-column label="操作" width="95" align="center">
          <template slot-scope="scope">
            <el-button
              :type="isSelected(scope.row.id) ? 'success' : 'primary'"
              size="mini"
              @click="chooseDisease(scope.row)"
            >{{ isSelected(scope.row.id) ? '已选择' : '添加' }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer">
        <el-button type="primary" @click="diseaseDialogVisible = false">完成选择（{{ selectedDiseases.length }}）</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import qs from 'qs'
import PhysicianPatientBar from '../../components/PhysicianPatientBar.vue'
import physicianPage from '../../mixins/physician-page'
import { OUT_URL } from '../../utils'

export default {
  name: 'HomeMedicalRecord',
  components: { PhysicianPatientBar },
  mixins: [physicianPage],
  data () {
    return {
      loadingRecord: false,
      saving: false,
      form: {
        readme: '',
        present: '',
        present_treat: '',
        history: '',
        allergy: '',
        physique: '',
        proposal: '',
        careful: ''
      },
      selectedDiseases: [],
      diseaseDialogVisible: false,
      diseaseKeyword: '',
      diseaseList: [],
      diseaseLoading: false
    }
  },
  mounted () {
    this.loadRecord()
  },
  methods: {
    emptyForm () {
      return {
        readme: '',
        present: '',
        present_treat: '',
        history: '',
        allergy: '',
        physique: '',
        proposal: '',
        careful: ''
      }
    },
    afterPatientChange () {
      this.loadRecord()
    },
    loadRecord () {
      this.selectedDiseases = []
      if (!this.registerId) {
        this.form = this.emptyForm()
        return
      }
      this.loadingRecord = true
      this.$http.get(OUT_URL + '/getHomeMedicalRecord', { params: { register_id: this.registerId } }).then(resp => {
        const data = resp.data
        if (data && data.id) {
          const form = {}
          Object.keys(this.emptyForm()).forEach(key => {
            form[key] = data[key] == null ? '' : data[key]
          })
          this.form = form
          this.selectedDiseases = data.diseases || []
        } else {
          this.form = this.emptyForm()
          this.selectedDiseases = []
        }
      }).catch(() => {
        this.$message.error('加载病历失败')
      }).finally(() => {
        this.loadingRecord = false
      })
    },
    openDiseaseDialog () {
      if (!this.registerId) {
        this.$message.warning('请先选择患者')
        return
      }
      this.diseaseDialogVisible = true
      this.diseaseKeyword = ''
      this.searchDiseases()
    },
    searchDiseases () {
      this.diseaseLoading = true
      const params = this.diseaseKeyword ? { keyword: this.diseaseKeyword } : {}
      this.$http.get(OUT_URL + '/getDisease', { params }).then(resp => {
        this.diseaseList = resp.data || []
      }).catch(() => {
        this.$message.error('加载疾病字典失败')
      }).finally(() => {
        this.diseaseLoading = false
      })
    },
    isSelected (id) {
      return this.selectedDiseases.some(item => item.id === id)
    },
    chooseDisease (row) {
      if (this.isSelected(row.id)) {
        return
      }
      this.selectedDiseases.push({
        id: row.id,
        disease_code: row.disease_code,
        disease_name: row.disease_name,
        diseaseICD: row.diseaseICD
      })
    },
    removeDisease (index) {
      this.selectedDiseases.splice(index, 1)
    },
    save () {
      if (!this.registerId) {
        this.$message.warning('请先选择患者')
        return
      }
      if (!this.form.readme || !this.form.readme.trim()) {
        this.$message.warning('请填写主诉')
        return
      }
      const payload = Object.assign({}, this.form, {
        register_id: this.registerId,
        disease_ids: this.selectedDiseases.map(item => item.id).join(',')
      })
      this.saving = true
      this.$http.post(OUT_URL + '/addHomeMedicalRecord', qs.stringify(payload), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error') {
          this.$message.error(data.msg || '保存失败')
        } else {
          this.$message.success(data.msg || '保存成功')
          this.loadRecord()
        }
      }).catch(() => {
        this.$message.error('保存病历失败，请稍后重试')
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
.disease-box {
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  padding: 10px 12px;
  min-height: 44px;
  background: #fafafa;
}
.placeholder {
  color: #c0c4cc;
  font-size: 13px;
  margin-right: 12px;
}
</style>