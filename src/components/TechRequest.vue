<template>
  <div class="page-card">
    <physician-patient-bar :register-id="registerId" @change="onPatientChange" />

    <el-alert
      v-if="!registerId"
      title="请先在上方选择患者，再进行申请开立。"
      type="info"
      :closable="false"
      show-icon
      style="margin-bottom: 16px"
    />

    <el-card v-if="registerId" shadow="never" style="margin-bottom: 16px">
      <div slot="header" class="card-header">
        <span class="card-title">当前患者已开立的{{ type }}申请（{{ existingList.length }}）</span>
        <span class="card-tip">提交后即同步到挂号收费窗口；缴费后医技科室才能看到</span>
        <el-button
          size="mini"
          icon="el-icon-refresh"
          style="margin-left: auto"
          :loading="existingLoading"
          @click="loadExisting(false)"
        >
          刷新
        </el-button>
      </div>
      <el-table
        v-loading="existingLoading"
        :data="existingList"
        border
        stripe
        max-height="260"
        empty-text="当前患者暂无已开立申请，请在下方选择项目提交"
      >
        <el-table-column prop="item_code" label="项目编码" min-width="160" show-overflow-tooltip />
        <el-table-column prop="item_name" label="项目名称" min-width="220" show-overflow-tooltip />
        <el-table-column label="价格" width="90" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.item_price) }}</template>
        </el-table-column>
        <el-table-column label="说明" min-width="150" show-overflow-tooltip>
          <template slot-scope="scope">{{ scope.row[fieldKeys.info] || '-' }}</template>
        </el-table-column>
        <el-table-column label="部位" width="110" show-overflow-tooltip>
          <template slot-scope="scope">{{ scope.row[fieldKeys.position] || '-' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="95" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" :type="orderStateTag(scope.row.item_state)">{{ scope.row.item_state }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="开立时间" width="155" align="center">
          <template slot-scope="scope">{{ formatTime(scope.row.item_create_time) }}</template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="never" style="margin-bottom: 16px">
      <div slot="header" class="card-header">
        <span class="card-title">{{ type }}项目检索</span>
        <span class="card-tip">输入编码或名称检索医技项目（最多显示 20 条，最新添加的项目优先显示）</span>
      </div>
      <el-form :inline="true" :model="searchQuery" size="small" class="search-form">
        <el-form-item label="项目编码">
          <el-input v-model.trim="searchQuery.tech_code" placeholder="请输入项目编码" clearable @keyup.enter.native="search" />
        </el-form-item>
        <el-form-item label="项目名称">
          <el-input v-model.trim="searchQuery.tech_name" placeholder="请输入项目名称" clearable @keyup.enter.native="search" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
          <el-button icon="el-icon-refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="searchList" border stripe max-height="320">
        <el-table-column prop="tech_code" label="项目编码" min-width="180" show-overflow-tooltip />
        <el-table-column prop="tech_name" label="项目名称" min-width="240" show-overflow-tooltip />
        <el-table-column prop="tech_format" label="规格" width="130" show-overflow-tooltip />
        <el-table-column label="价格" width="90" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.tech_price) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template slot-scope="scope">
            <el-button type="primary" size="mini" icon="el-icon-plus" @click="addItem(scope.row)">选择</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">已选择的{{ type }}项目（{{ selectedList.length }}）</span>
        <span class="card-tip">确认项目后填写申请信息并提交，提交后状态为“已开立”并立即同步收费窗口</span>
      </div>

      <el-table :data="selectedList" border stripe empty-text="暂未选择项目，请从上方检索结果中添加">
        <el-table-column prop="tech_code" label="项目编码" min-width="180" show-overflow-tooltip />
        <el-table-column prop="tech_name" label="项目名称" min-width="240" show-overflow-tooltip />
        <el-table-column prop="tech_format" label="规格" width="130" />
        <el-table-column label="价格" width="90" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.tech_price) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="90" align="center">
          <template slot-scope="scope">
            <el-button type="danger" size="mini" plain icon="el-icon-delete" @click="removeItem(scope.$index)">移除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-form :model="form" label-width="110px" size="small" style="margin-top: 18px; max-width: 760px">
        <el-form-item :label="fieldLabels.info">
          <el-input v-model="form.info" type="textarea" :rows="2" :placeholder="'请输入' + fieldLabels.info" />
        </el-form-item>
        <el-form-item :label="fieldLabels.position">
          <el-input v-model="form.position" :placeholder="'请输入' + fieldLabels.position" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入备注（可选）" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="submitting" :disabled="!registerId || selectedList.length === 0" @click="submit">
            提交{{ type }}申请
          </el-button>
          <el-button @click="selectedList = []">清空已选</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import qs from 'qs'
import PhysicianPatientBar from './PhysicianPatientBar.vue'
import physicianPage from '../mixins/physician-page'
import { OUT_URL, formatMoney, formatTime, orderStateTag } from '../utils'

export default {
  name: 'TechRequest',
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
      existingLoading: false,
      submitting: false,
      existingList: [],
      existingSignature: '',
      pollTimer: null,
      searchQuery: { tech_code: '', tech_name: '' },
      searchList: [],
      selectedList: [],
      form: { info: '', position: '', remark: '' }
    }
  },
  computed: {
    searchUrl () {
      if (this.type === '检查') return '/getCheck'
      if (this.type === '检验') return '/getInspection'
      return '/getDisposal'
    },
    addUrl () {
      if (this.type === '检查') return '/addCheckRequest'
      if (this.type === '检验') return '/addInspectionRequest'
      return '/addDisposalRequest'
    },
    existingUrl () {
      if (this.type === '检查') return '/getPatientItemByCheck'
      if (this.type === '检验') return '/getPatientItemByInspection'
      return '/getPatientItemByDisposal'
    },
    fieldLabels () {
      if (this.type === '检查') {
        return { info: '检查目的/说明', position: '检查部位', remark: '备注' }
      }
      if (this.type === '检验') {
        return { info: '目的要求', position: '检验部位', remark: '备注' }
      }
      return { info: '处置说明', position: '处置部位', remark: '备注' }
    },
    fieldKeys () {
      if (this.type === '检查') {
        return { info: 'check_info', position: 'check_position', remark: 'check_remark' }
      }
      if (this.type === '检验') {
        return { info: 'inspection_info', position: 'inspection_position', remark: 'inspection_remark' }
      }
      return { info: 'disposal_info', position: 'disposal_position', remark: 'disposal_remark' }
    }
  },
  mounted () {
    this.search()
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
      // 切换患者后保留已选项目，同时刷新该患者已提交的申请
      this.loadExisting(false)
    },
    refreshOnFocus () {
      if (this.registerId) this.loadExisting(true)
    },
    loadExisting (silent) {
      if (!this.registerId) {
        this.existingList = []
        this.existingSignature = ''
        return
      }
      if (silent !== true) this.existingLoading = true
      this.$http.get(OUT_URL + this.existingUrl, { params: { register_id: this.registerId } }).then(resp => {
        const rows = resp.data || []
        const signature = rows.map(row => [row.id, row.item_state, row.item_name, row.item_create_time].join(':')).join(',')
        if (silent === true && signature === this.existingSignature) return
        this.existingSignature = signature
        this.existingList = rows
      }).catch(() => {
        if (silent !== true) this.$message.error('加载已开立' + this.type + '申请失败')
      }).finally(() => {
        if (silent !== true) this.existingLoading = false
      })
    },
    search () {
      this.loading = true
      this.$http.get(OUT_URL + this.searchUrl, { params: this.searchQuery }).then(resp => {
        this.searchList = resp.data || []
      }).catch(() => {
        this.$message.error('加载' + this.type + '项目失败')
      }).finally(() => {
        this.loading = false
      })
    },
    resetSearch () {
      this.searchQuery = { tech_code: '', tech_name: '' }
      this.search()
    },
    addItem (row) {
      if (this.selectedList.some(item => item.id === row.id)) {
        this.$message.info('该项目已经在申请列表中')
        return
      }
      this.selectedList.push(Object.assign({}, row))
    },
    removeItem (index) {
      this.selectedList.splice(index, 1)
    },
    submit () {
      if (!this.registerId) {
        this.$message.warning('请先选择患者')
        return
      }
      if (this.selectedList.length === 0) {
        this.$message.warning('请先选择' + this.type + '项目')
        return
      }
      const payload = {
        register_id: this.registerId,
        medical_technology_ids: this.selectedList.map(item => item.id)
      }
      payload[this.fieldKeys.info] = this.form.info
      payload[this.fieldKeys.position] = this.form.position
      payload[this.fieldKeys.remark] = this.form.remark
      this.submitting = true
      this.$http.post(OUT_URL + this.addUrl, qs.stringify(payload, { arrayFormat: 'repeat' }), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error') {
          this.$message.error(data.msg || '提交失败')
        } else {
          this.$message.success((data.msg || '保存成功') + '，已同步到挂号收费窗口')
          this.selectedList = []
          this.form = { info: '', position: '', remark: '' }
          this.loadExisting(false)
        }
      }).catch(() => {
        this.$message.error(this.type + '申请提交失败，请检查 8092 后端')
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
</style>