<template>
  <div class="page-card">
    <div v-if="mode === 'apply'" class="stat-row">
      <el-card shadow="never" class="stat-card">
        <div class="stat-num warning">{{ stats.wait }}</div>
        <div class="stat-label">待执行{{ type }}患者</div>
      </el-card>
      <el-card shadow="never" class="stat-card">
        <div class="stat-num primary">{{ stats.finish }}</div>
        <div class="stat-label">待录入结果患者</div>
      </el-card>
      <el-card shadow="never" class="stat-card stat-tip-card">
        <div class="stat-tip">
          工作流程：医生开立{{ type }}申请 → 收费处缴费 → 医技科室患者录入（执行）→ 结果录入 → 医生查看结果
        </div>
      </el-card>
    </div>

    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">{{ titleText }}</span>
        <span class="card-tip">{{ tipText }}</span>
        <div style="margin-left: auto">
          <el-button v-if="mode === 'apply'" type="text" icon="el-icon-edit-outline" @click="goInputPage">去结果录入</el-button>
          <el-button size="mini" icon="el-icon-refresh" @click="loadList">刷新</el-button>
        </div>
      </div>

      <el-form :inline="true" :model="query" size="small" class="search-form">
        <el-form-item label="病历号">
          <el-input v-model.trim="query.case_number" placeholder="请输入病历号" clearable @keyup.enter.native="search" />
        </el-form-item>
        <el-form-item label="患者姓名">
          <el-input v-model.trim="query.real_name" placeholder="请输入姓名" clearable @keyup.enter.native="search" />
        </el-form-item>
        <el-form-item v-if="mode === 'manage'" label="单据状态">
          <el-select v-model="query.state" clearable placeholder="全部状态" style="width: 150px">
            <el-option v-for="s in stateOptions" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="search">查询</el-button>
          <el-button icon="el-icon-refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 申请/患者录入/结果录入：患者维度列表 -->
      <el-table v-if="mode !== 'manage'" v-loading="loading" :data="list" border stripe :empty-text="emptyText" style="width: 100%">
        <el-table-column prop="case_number" label="病历号" width="120" />
        <el-table-column prop="real_name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="65" align="center" />
        <el-table-column prop="age" label="年龄" width="65" align="center" />
        <el-table-column prop="dept_name" label="挂号科室" width="140" show-overflow-tooltip />
        <el-table-column prop="employee_name" label="挂号医生" width="100" />
        <el-table-column prop="card_number" label="就诊卡/身份证号" min-width="165" />
        <el-table-column label="就诊时间" width="165" align="center">
          <template slot-scope="scope">{{ formatTime(scope.row.visit_date) }}</template>
        </el-table-column>
        <el-table-column prop="noon" label="午别" width="65" align="center" />
        <el-table-column label="操作" width="125" align="center">
          <template slot-scope="scope">
            <el-button v-if="mode === 'apply'" type="primary" size="mini" @click="goPatientPage(scope.row)">去录入</el-button>
            <el-button v-if="mode === 'patient'" type="primary" size="mini" @click="openPatientDialog(scope.row)">患者录入</el-button>
            <el-button v-if="mode === 'input'" type="warning" size="mini" @click="openInputDialog(scope.row)">结果录入</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 综合查询：单据明细列表 -->
      <el-table v-if="mode === 'manage'" v-loading="loading" :data="manageList" border stripe style="width: 100%">
        <el-table-column prop="case_number" label="病历号" width="105" />
        <el-table-column prop="real_name" label="姓名" width="85" />
        <el-table-column prop="item_code" label="项目编码" min-width="135" show-overflow-tooltip />
        <el-table-column prop="item_name" label="项目名称" min-width="180" show-overflow-tooltip />
        <el-table-column label="价格" width="80" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.item_price) }}</template>
        </el-table-column>
        <el-table-column prop="info" label="目的/说明" min-width="120" show-overflow-tooltip />
        <el-table-column prop="position" label="部位" width="95" show-overflow-tooltip />
        <el-table-column label="开立时间" width="150" align="center">
          <template slot-scope="scope">{{ formatTime(scope.row.creation_time) }}</template>
        </el-table-column>
        <el-table-column label="执行时间" width="150" align="center">
          <template slot-scope="scope">{{ formatTime(scope.row.execute_time) }}</template>
        </el-table-column>
        <el-table-column prop="doctor" label="执行人员" width="90" align="center" />
        <el-table-column prop="state" label="状态" width="90" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" :type="orderStateTag(scope.row.state)">{{ scope.row.state }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="result" label="结果" min-width="150" show-overflow-tooltip />
        <el-table-column prop="remark" label="备注" min-width="110" show-overflow-tooltip />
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

    <!-- 患者录入弹窗：选择执行科室与执行医生 -->
    <el-dialog
      v-if="mode === 'patient'"
      :title="'患者' + type + '录入 - ' + (currentPatient.real_name || '')"
      :visible.sync="dialogVisible"
      width="1060px"
      @closed="resetDialog"
    >
      <el-alert
        :title="'请勾选本次实际执行的' + type + '项目，并选择执行科室与执行医生；确认后单据状态变为“执行完成”。'"
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 12px"
      />
      <el-table
        ref="itemsTable"
        v-loading="detailLoading"
        :data="items"
        border
        stripe
        max-height="360"
        @selection-change="handleItemSelection"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column prop="item_code" label="项目编码" min-width="160" show-overflow-tooltip />
        <el-table-column prop="item_name" label="项目名称" min-width="220" show-overflow-tooltip />
        <el-table-column prop="item_format" label="规格" width="120" show-overflow-tooltip />
        <el-table-column label="价格" width="85" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.item_price) }}</template>
        </el-table-column>
        <el-table-column prop="info" label="目的/说明" min-width="140" show-overflow-tooltip />
        <el-table-column prop="position" label="部位" width="105" show-overflow-tooltip />
        <el-table-column prop="state" label="状态" width="85" align="center" />
      </el-table>
      <el-form :inline="true" size="small" style="margin-top: 16px">
        <el-form-item label="执行科室">
          <el-select v-model="execDeptId" placeholder="请选择执行科室" style="width: 210px" @change="handleDeptChange">
            <el-option v-for="dept in depts" :key="dept.id" :label="dept.dept_name" :value="dept.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="执行医生">
          <el-select v-model="execEmpId" placeholder="请选择执行医生" style="width: 210px" :disabled="!execDeptId">
            <el-option v-for="emp in emps" :key="emp.id" :label="emp.realname" :value="emp.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <span class="selected-tip">已选 {{ itemSelection.length }} 项</span>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitting" :disabled="itemSelection.length === 0 || !execEmpId" @click="confirmExecute">
          确认执行
        </el-button>
      </span>
    </el-dialog>

    <!-- 结果录入弹窗：逐条填写结果 -->
    <el-dialog
      v-if="mode === 'input'"
      :title="type + '结果录入 - ' + (currentPatient.real_name || '')"
      :visible.sync="dialogVisible"
      width="1120px"
      @closed="resetDialog"
    >
      <el-alert
        title="请为每个已执行的项目填写结果并点击保存，保存后状态变为“已出结果”。"
        type="warning"
        :closable="false"
        show-icon
        style="margin-bottom: 12px"
      />
      <el-table v-loading="detailLoading" :data="items" border stripe>
        <el-table-column prop="item_code" label="项目编码" min-width="150" show-overflow-tooltip />
        <el-table-column prop="item_name" label="项目名称" min-width="210" show-overflow-tooltip />
        <el-table-column label="价格" width="80" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.item_price) }}</template>
        </el-table-column>
        <el-table-column prop="info" label="目的/说明" min-width="130" show-overflow-tooltip />
        <el-table-column prop="result" label="已录入结果" min-width="150" show-overflow-tooltip />
        <el-table-column label="本次结果" width="260">
          <template slot-scope="scope">
            <el-input v-model="scope.row._result" type="textarea" :rows="2" placeholder="请输入结果内容" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template slot-scope="scope">
            <el-button type="primary" size="mini" :loading="scope.row._saving" @click="saveResult(scope.row)">保存结果</el-button>
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer">
        <el-button @click="dialogVisible = false">关 闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import qs from 'qs'
import {
  OUT_URL,
  formatTime,
  formatMoney,
  orderStateTag,
  getLoginUser
} from '../utils'

export default {
  name: 'MedTechModule',
  props: {
    type: {
      type: String,
      default: '检查'
    },
    mode: {
      type: String,
      default: 'apply'
    }
  },
  data () {
    return {
      loading: false,
      query: {
        case_number: '',
        real_name: '',
        state: ''
      },
      list: [],
      manageList: [],
      page: {
        nowPageNumber: 1,
        pageSize: 10,
        total: 0
      },
      stats: {
        wait: 0,
        finish: 0
      },
      stateOptions: ['已开立', '已缴费', '执行完成', '已出结果', '已退费', '已作废'],
      dialogVisible: false,
      detailLoading: false,
      submitting: false,
      currentPatient: {},
      items: [],
      itemSelection: [],
      depts: [],
      emps: [],
      execDeptId: null,
      execEmpId: null,
      timer: null
    }
  },
  computed: {
    prefix () {
      if (this.type === '检查') return 'Check'
      if (this.type === '检验') return 'Inspection'
      return 'Disposal'
    },
    fields () {
      if (this.type === '检查') {
        return {
          info: 'check_info',
          position: 'check_position',
          remark: 'check_remark',
          time: 'check_time',
          result: 'check_result',
          state: 'check_state',
          doctor: 'check_employee_name',
          employeeKey: 'check_employee_id'
        }
      }
      if (this.type === '检验') {
        return {
          info: 'inspection_info',
          position: 'inspection_position',
          remark: 'inspection_remark',
          time: 'inspection_time',
          result: 'inspection_result',
          state: 'inspection_state',
          doctor: 'inspection_employee_name',
          employeeKey: 'inspection_employee_id'
        }
      }
      return {
        info: 'disposal_info',
        position: 'disposal_position',
        remark: 'disposal_remark',
        time: 'disposal_time',
        result: 'disposal_result',
        state: 'disposal_state',
        doctor: 'disposal_employee_name',
        employeeKey: 'disposal_employee_id'
      }
    },
    titleText () {
      const modeLabel = {
        apply: '申请查看',
        patient: '患者录入',
        input: '结果录入',
        manage: '综合查询'
      }
      return this.type + (modeLabel[this.mode] || '')
    },
    tipText () {
      if (this.mode === 'apply') return '当天已缴费且等待执行的' + this.type + '患者（每 4 秒自动同步最新缴费结果）'
      if (this.mode === 'patient') return '选择已缴费患者，为其登记执行的' + this.type + '项目和执行医生'
      if (this.mode === 'input') return '执行完成、等待录入结果的' + this.type + '患者'
      return '按病历号、姓名、状态查询全部' + this.type + '申请单'
    },
    emptyText () {
      if (this.mode === 'apply') return '暂无已缴费且等待执行的' + this.type + '患者；医生开立申请后需先到收费窗口缴费，缴费成功后会自动出现在这里'
      if (this.mode === 'patient') return '暂无待录入的已缴费' + this.type + '患者'
      if (this.mode === 'input') return '暂无执行完成、等待录入结果的' + this.type + '患者'
      return '暂无数据'
    },
    patientPath () {
      if (this.type === '检查') return '/check-patient'
      if (this.type === '检验') return '/inspection-patient'
      return '/disposal-patient'
    },
    inputPath () {
      if (this.type === '检查') return '/check-input'
      if (this.type === '检验') return '/inspection-input'
      return '/disposal-input'
    }
  },
  mounted () {
    this.loadList().then(() => {
      if (this.mode === 'patient' && this.$route.query.register_id) {
        const id = Number(this.$route.query.register_id)
        const row = this.list.find(item => item.id === id)
        if (row) {
          this.openPatientDialog(row)
        }
      }
    })
    if (this.mode === 'apply') {
      this.timer = setInterval(() => {
        if (!this.dialogVisible && !this.loading && document.visibilityState !== 'hidden') {
          this.loadList(true)
        }
      }, 4000)
    }
    window.addEventListener('focus', this.refreshOnFocus)
  },
  beforeDestroy () {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
    window.removeEventListener('focus', this.refreshOnFocus)
  },
  methods: {
    formatTime,
    formatMoney,
    orderStateTag,
    refreshOnFocus () {
      if (!this.dialogVisible) this.loadList(true)
    },
    loadList (silent) {
      const isSilent = silent === true
      if (!isSilent) this.loading = true
      const params = {
        case_number: this.query.case_number,
        real_name: this.query.real_name,
        nowPageNumber: this.page.nowPageNumber,
        pageSize: this.page.pageSize
      }
      let url
      if (this.mode === 'input') {
        url = '/getFinish' + this.prefix
      } else if (this.mode === 'manage') {
        url = '/get' + this.prefix + 'ManageList'
        params[this.fields.state] = this.query.state
      } else {
        url = '/getWait' + this.prefix
      }
      return this.$http.get(OUT_URL + url, { params }).then(resp => {
        const data = resp.data || {}
        const rows = data.list || []
        this.page.total = data.totalCount || 0
        if (this.mode === 'manage') {
          const f = this.fields
          this.manageList = rows.map(row => ({
            id: row.id,
            register_id: row.register_id,
            case_number: row.case_number,
            real_name: row.real_name,
            item_code: row.item_code,
            item_name: row.item_name,
            item_format: row.item_format,
            item_price: row.item_price,
            info: row[f.info],
            position: row[f.position],
            remark: row[f.remark],
            creation_time: row.creation_time,
            execute_time: row[f.time],
            result: row[f.result],
            state: row[f.state],
            doctor: row[f.doctor]
          }))
        } else {
          this.list = rows
          if (this.mode === 'apply') {
            this.stats.wait = this.page.total
          }
        }
      }).catch(() => {
        if (!isSilent) this.$message.error('加载' + this.type + '列表失败，请确认 8092 后端已启动')
      }).finally(() => {
        if (!isSilent) this.loading = false
        if (this.mode === 'apply') {
          this.loadFinishCount()
        }
      })
    },
    loadFinishCount () {
      this.$http.get(OUT_URL + '/getFinish' + this.prefix + 'Count').then(resp => {
        this.stats.finish = resp.data || 0
      }).catch(() => {})
    },
    search () {
      this.page.nowPageNumber = 1
      this.loadList()
    },
    resetQuery () {
      this.query = { case_number: '', real_name: '', state: '' }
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
    goPatientPage (row) {
      this.$router.push({ path: this.patientPath, query: { register_id: row.id, name: row.real_name } })
    },
    goInputPage () {
      this.$router.push({ path: this.inputPath })
    },
    resetDialog () {
      this.items = []
      this.itemSelection = []
      this.execDeptId = null
      this.execEmpId = null
      this.emps = []
      this.currentPatient = {}
    },
    normalizeItems (rows, stateKey, resultKey, infoKey, positionKey) {
      return rows.map(row => ({
        id: row.id,
        item_code: row.item_code,
        item_name: row.item_name,
        item_format: row.item_format,
        item_price: row.item_price,
        info: row[infoKey],
        position: row[positionKey],
        state: row.item_state || row[stateKey],
        result: row[resultKey] || '',
        raw: row,
        _result: row[resultKey] || '',
        _saving: false
      }))
    },
    loadDepts () {
      this.$http.get(OUT_URL + '/get' + this.prefix + 'PatientDept').then(resp => {
        this.depts = resp.data || []
      }).catch(() => {
        this.$message.error('加载' + this.type + '科室失败')
      })
    },
    handleDeptChange (deptId) {
      this.execEmpId = null
      this.emps = []
      if (!deptId) return
      this.$http.get(OUT_URL + '/get' + this.prefix + 'PatientEmp', { params: { deptment_id: deptId } }).then(resp => {
        this.emps = resp.data || []
      }).catch(() => {
        this.$message.error('加载科室员工失败')
      })
    },
    openPatientDialog (row) {
      this.currentPatient = row
      this.detailLoading = true
      this.items = []
      this.itemSelection = []
      this.execDeptId = null
      this.execEmpId = null
      this.emps = []
      this.dialogVisible = true
      if (this.depts.length === 0) {
        this.loadDepts()
      }
      this.$http.get(OUT_URL + '/get' + this.prefix + 'Patient', { params: { register_id: row.id } }).then(resp => {
        const f = this.fields
        this.items = this.normalizeItems(resp.data || [], f.state, f.result, f.info, f.position)
        if (this.items.length === 0) {
          this.dialogVisible = false
          this.$message.info('该患者没有待执行的' + this.type + '项目')
          return
        }
        this.$nextTick(() => {
          if (this.$refs.itemsTable) {
            this.$refs.itemsTable.toggleAllSelection()
          }
        })
      }).catch(() => {
        this.$message.error('加载患者' + this.type + '项目失败')
      }).finally(() => {
        this.detailLoading = false
      })
    },
    handleItemSelection (rows) {
      this.itemSelection = rows
    },
    confirmExecute () {
      if (this.itemSelection.length === 0) {
        this.$message.warning('请先勾选要执行的项目')
        return
      }
      if (!this.execEmpId) {
        this.$message.warning('请选择执行医生')
        return
      }
      this.submitting = true
      const f = this.fields
      const requests = this.itemSelection.map(item => {
        const payload = { id: item.id }
        payload[f.employeeKey] = this.execEmpId
        return this.$http.post(OUT_URL + '/updata' + this.prefix + 'Patient', qs.stringify(payload), {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        })
      })
      Promise.all(requests).then(responses => {
        const bad = responses.find(resp => resp.data && resp.data.status === 'error')
        if (bad) throw new Error(bad.data.msg || '执行失败')
        this.$message.success('执行完成')
        this.dialogVisible = false
        this.loadList()
      }).catch(error => {
        this.$message.error(error.message || '执行失败，请稍后重试')
        this.loadList()
      }).finally(() => {
        this.submitting = false
      })
    },
    openInputDialog (row) {
      this.currentPatient = row
      this.detailLoading = true
      this.items = []
      this.dialogVisible = true
      this.$http.get(OUT_URL + '/getFinish' + this.prefix + 'ByRegistid', { params: { id: row.id } }).then(resp => {
        const f = this.fields
        this.items = this.normalizeItems(resp.data || [], f.state, f.result, f.info, f.position)
        if (this.items.length === 0) {
          this.dialogVisible = false
          this.$message.info('该患者没有待录入结果的' + this.type + '项目')
        }
      }).catch(() => {
        this.$message.error('加载待录入项目失败')
      }).finally(() => {
        this.detailLoading = false
      })
    },
    saveResult (item) {
      if (!item._result || !item._result.trim()) {
        this.$message.warning('请填写结果内容')
        return
      }
      const user = getLoginUser()
      if (!user.id) {
        this.$message.error('未获取到当前登录人员，请重新登录')
        return
      }
      item._saving = true
      const f = this.fields
      const payload = {
        id: item.id,
        employee_id: user.id
      }
      payload[f.result] = item._result.trim()
      this.$http.post(OUT_URL + '/update' + this.prefix + 'Input', qs.stringify(payload), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }).then(resp => {
        const data = resp.data || {}
        if (data.status === 'error') {
          this.$message.error(data.msg || '结果录入失败')
          return
        }
        this.$message.success(data.msg || '结果录入成功')
        this.items = this.items.filter(row => row.id !== item.id)
        if (this.items.length === 0) {
          this.dialogVisible = false
        }
        this.loadList()
      }).catch(() => {
        this.$message.error('结果录入失败，请稍后重试')
      }).finally(() => {
        item._saving = false
      })
    }
  }
}
</script>

<style scoped>
.page-card {
  min-height: 100%;
}
.stat-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}
.stat-card {
  width: 220px;
  text-align: center;
}
.stat-tip-card {
  flex: 1;
  width: auto;
  text-align: left;
}
.stat-num {
  font-size: 30px;
  font-weight: bold;
  line-height: 1.2;
}
.stat-num.warning {
  color: #e6a23c;
}
.stat-num.primary {
  color: #409eff;
}
.stat-label {
  margin-top: 6px;
  color: #909399;
  font-size: 14px;
}
.stat-tip {
  color: #606266;
  font-size: 13px;
  line-height: 1.8;
}
.card-header {
  display: flex;
  align-items: center;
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
.selected-tip {
  color: #606266;
  font-size: 13px;
}
</style>