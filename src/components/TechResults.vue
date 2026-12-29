<template>
  <div class="page-card">
    <physician-patient-bar :register-id="registerId" @change="onPatientChange" />

    <el-alert
      v-if="!registerId"
      title="请先在上方选择患者，再查看检查/检验结果。"
      type="info"
      :closable="false"
      show-icon
      style="margin-bottom: 16px"
    />

    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">患者{{ type }}结果</span>
        <span class="card-tip">显示已执行及已出结果的{{ type }}项目</span>
        <el-button size="mini" icon="el-icon-refresh" style="margin-left: auto" :disabled="!registerId" @click="loadResults">刷新</el-button>
      </div>
      <el-table v-loading="loading" :data="rows" border stripe empty-text="暂无检查/检验结果记录">
        <el-table-column prop="item_code" label="项目编码" min-width="150" show-overflow-tooltip />
        <el-table-column prop="item_name" label="项目名称" min-width="210" show-overflow-tooltip />
        <el-table-column prop="item_format" label="规格" width="120" show-overflow-tooltip />
        <el-table-column label="价格" width="85" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.item_price) }}</template>
        </el-table-column>
        <el-table-column prop="info" label="目的/说明" min-width="150" show-overflow-tooltip />
        <el-table-column prop="position" label="部位" width="110" show-overflow-tooltip />
        <el-table-column prop="doctor" label="执行人员" width="100" align="center" />
        <el-table-column label="执行时间" width="160" align="center">
          <template slot-scope="scope">{{ formatTime(scope.row.execute_time) }}</template>
        </el-table-column>
        <el-table-column prop="state" label="状态" width="95" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" :type="orderStateTag(scope.row.state)">{{ scope.row.state }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="result" label="结果" min-width="220" show-overflow-tooltip>
          <template slot-scope="scope">
            <span v-if="scope.row.result">{{ scope.row.result }}</span>
            <span v-else class="placeholder">尚未录入结果</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import PhysicianPatientBar from './PhysicianPatientBar.vue'
import physicianPage from '../mixins/physician-page'
import { OUT_URL, formatMoney, formatTime, orderStateTag } from '../utils'

export default {
  name: 'TechResults',
  components: { PhysicianPatientBar },
  mixins: [physicianPage],
  props: {
    type: {
      type: String,
      default: '检查'
    }
  },
  data () {
    return {
      loading: false,
      rows: []
    }
  },
  computed: {
    url () {
      return this.type === '检查' ? '/getCheckResults' : '/getInspectionResults'
    },
    fields () {
      if (this.type === '检查') {
        return {
          info: 'check_info',
          position: 'check_position',
          time: 'check_time',
          state: 'check_state',
          result: 'check_result',
          doctor: 'check_employee_name'
        }
      }
      return {
        info: 'inspection_info',
        position: 'inspection_position',
        time: 'inspection_time',
        state: 'inspection_state',
        result: 'inspection_result',
        doctor: 'inspection_employee_name'
      }
    }
  },
  mounted () {
    this.loadResults()
  },
  methods: {
    formatMoney,
    formatTime,
    orderStateTag,
    afterPatientChange () {
      this.loadResults()
    },
    loadResults () {
      if (!this.registerId) {
        this.rows = []
        return
      }
      this.loading = true
      this.$http.get(OUT_URL + this.url, { params: { register_id: this.registerId } }).then(resp => {
        const list = resp.data || []
        const f = this.fields
        this.rows = list.map(row => ({
          id: row.id,
          item_code: row.item_code,
          item_name: row.item_name,
          item_format: row.item_format,
          item_price: row.item_price,
          info: row[f.info],
          position: row[f.position],
          execute_time: row[f.time],
          state: row[f.state],
          result: row[f.result],
          doctor: row[f.doctor]
        }))
      }).catch(() => {
        this.$message.error('加载' + this.type + '结果失败')
      }).finally(() => {
        this.loading = false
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
.placeholder {
  color: #c0c4cc;
}
</style>