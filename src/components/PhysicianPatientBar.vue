<template>
  <el-card shadow="never" class="patient-bar-card">
    <div class="patient-bar">
      <span class="label"><i class="el-icon-user"></i> 当前患者：</span>
      <el-select
        :value="registerId"
        filterable
        clearable
        placeholder="请选择患者（可按姓名或病历号筛选）"
        style="width: 360px"
        @change="handleChange"
      >
        <el-option
          v-for="item in patients"
          :key="item.id"
          :label="item.real_name + '（' + item.case_number + '）'"
          :value="item.id"
        >
          <span>{{ item.real_name }}（{{ item.case_number }}）</span>
          <span class="option-state">{{ stateText(item.visit_state) }}</span>
        </el-option>
      </el-select>
      <el-tag v-if="registerId" type="success" effect="plain" style="margin-left: 12px">正在诊疗</el-tag>
      <span v-if="selectedPatient" class="patient-extra">
        {{ selectedPatient.gender || '' }} {{ selectedPatient.age != null ? selectedPatient.age + '岁' : '' }}
        <template v-if="selectedPatient.dept_name"> · {{ selectedPatient.dept_name }}</template>
      </span>
      <el-button size="mini" icon="el-icon-refresh" style="margin-left: auto" @click="loadPatients">刷新患者列表</el-button>
    </div>
  </el-card>
</template>

<script>
import { OUT_URL, stateText } from '../utils'

export default {
  name: 'PhysicianPatientBar',
  props: {
    registerId: {
      type: Number,
      default: null
    }
  },
  data () {
    return {
      patients: []
    }
  },
  computed: {
    selectedPatient () {
      return this.patients.find(p => p.id === this.registerId) || null
    }
  },
  mounted () {
    this.loadPatients()
  },
  methods: {
    stateText,
    loadPatients () {
      const user = JSON.parse(sessionStorage.getItem('loginUser') || '{}')
      const params = { nowPageNumber: 1, pageSize: 100 }
      if (user.dept_type === '门诊' && user.id) {
        params.employee_id = user.id
      }
      this.$http.get(OUT_URL + '/getPatientQuery', { params }).then(resp => {
        this.patients = (resp.data && resp.data.list) || []
      }).catch(() => {
        this.$message.error('加载患者列表失败，请确认 8092 后端已启动')
      })
    },
    handleChange (value) {
      if (!value) {
        this.$emit('change', null)
        return
      }
      const patient = this.patients.find(p => p.id === value)
      if (patient) {
        this.$emit('change', patient)
      }
    }
  }
}
</script>

<style scoped>
.patient-bar-card {
  margin-bottom: 16px;
}
.patient-bar-card ::v-deep .el-card__body {
  padding: 12px 18px;
}
.patient-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.patient-bar .label {
  color: #606266;
  font-size: 14px;
  font-weight: bold;
}
.option-state {
  float: right;
  color: #909399;
  font-size: 12px;
}
.patient-extra {
  color: #909399;
  font-size: 13px;
  margin-left: 8px;
}
</style>