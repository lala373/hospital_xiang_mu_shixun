<template>
  <div class="page-card">
    <el-card shadow="never">
      <div slot="header" class="card-header">
        <span class="card-title">窗口挂号</span>
        <span class="card-tip">录入患者基本信息，选择科室、号别、午别和坐诊医生后完成挂号</span>
      </div>

      <el-form ref="form" :model="form" :rules="rules" label-width="110px" size="small">
        <el-divider content-position="left">患者基本信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="病历号" prop="case_number">
              <el-input v-model.trim="form.case_number" placeholder="自动生成，可修改">
                <el-button slot="append" icon="el-icon-refresh" title="重新生成" @click="loadMaxCaseNumber" />
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="患者姓名" prop="real_name">
              <el-input v-model.trim="form.real_name" placeholder="请输入患者姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender">
                <el-radio label="男">男</el-radio>
                <el-radio label="女">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="身份证号" prop="card_number">
              <el-input v-model.trim="form.card_number" maxlength="18" placeholder="请输入身份证号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出生日期">
              <el-date-picker
                v-model="form.birthday"
                type="date"
                value-format="yyyy-MM-dd"
                placeholder="选择出生日期"
                style="width: 100%"
                @change="calcAge"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="年龄">
              <el-input v-model="form.age" placeholder="年龄" style="width: 110px" />
              <el-select v-model="form.age_type" style="width: 80px; margin-left: 8px">
                <el-option label="岁" value="年" />
                <el-option label="天" value="天" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="家庭住址">
              <el-input v-model.trim="form.home_address" placeholder="请输入家庭住址（可选）" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">挂号信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="挂号科室" prop="deptment_id">
              <el-select v-model="form.deptment_id" filterable placeholder="请选择科室" style="width: 100%" @change="handleDeptChange">
                <el-option v-for="dept in deptList" :key="dept.id" :label="dept.dept_name" :value="dept.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="号别" prop="regist_level_id">
              <el-select v-model="form.regist_level_id" placeholder="请选择号别" style="width: 100%" @change="handleLevelChange">
                <el-option
                  v-for="level in levelList"
                  :key="level.id"
                  :label="level.regist_name + '（¥' + formatMoney(level.regist_fee) + '）'"
                  :value="level.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="午别" prop="noon">
              <el-select v-model="form.noon" style="width: 100%" @change="handleNoonChange">
                <el-option label="上午" value="上午" />
                <el-option label="下午" value="下午" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="坐诊医生" prop="employee_id">
              <el-select v-model="form.employee_id" filterable placeholder="请先选择科室和号别" style="width: 100%" @change="refreshCount">
                <el-option
                  v-for="doctor in doctorList"
                  :key="doctor.id"
                  :label="doctor.realname + '（' + (doctor.rule_name || '') + '）'"
                  :value="doctor.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="结算类别" prop="settle_category_id">
              <el-select v-model="form.settle_category_id" placeholder="请选择结算类别" style="width: 100%">
                <el-option v-for="settle in settleList" :key="settle.id" :label="settle.settle_name" :value="settle.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="挂号金额">
              <el-input v-model="form.regist_money" readonly>
                <template slot="prepend">¥</template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="收费方式" prop="regist_method">
              <el-select v-model="form.regist_method" style="width: 100%">
                <el-option v-for="item in payMethods" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="病历本" prop="is_book">
              <el-radio-group v-model="form.is_book">
                <el-radio label="要">要</el-radio>
                <el-radio label="否">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="号源情况">
              <span v-if="form.employee_id" class="quota-text">
                今日已挂号 <b>{{ alreadyCount }}</b> 人 / 限额 <b>{{ currentQuota }}</b> 人
              </span>
              <span v-else class="quota-text muted">选择医生后显示</span>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item>
          <el-button type="primary" :loading="submitting" icon="el-icon-check" @click="submit">确认挂号</el-button>
          <el-button icon="el-icon-refresh" @click="resetForm">重置表单</el-button>
          <span class="submit-tip">挂号成功后将生成一条状态为“已挂号”的就诊记录</span>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import qs from 'qs'
import { OUT_URL, formatMoney, formatTime } from '../../utils'

export default {
  name: 'OnsiteRegistration',
  data () {
    return {
      submitting: false,
      deptList: [],
      levelList: [],
      settleList: [],
      doctorList: [],
      alreadyCount: 0,
      payMethods: ['现金', '银行卡', '微信', '医保卡', '支付宝'],
      form: {
        case_number: '',
        real_name: '',
        gender: '男',
        card_number: '',
        birthday: '',
        age: '',
        age_type: '年',
        home_address: '',
        noon: '上午',
        deptment_id: null,
        regist_level_id: null,
        employee_id: null,
        settle_category_id: null,
        is_book: '否',
        regist_method: '现金',
        regist_money: ''
      },
      rules: {
        case_number: [{ required: true, message: '请输入病历号', trigger: 'blur' }],
        real_name: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
        deptment_id: [{ required: true, message: '请选择挂号科室', trigger: 'change' }],
        regist_level_id: [{ required: true, message: '请选择号别', trigger: 'change' }],
        noon: [{ required: true, message: '请选择午别', trigger: 'change' }],
        employee_id: [{ required: true, message: '请选择坐诊医生', trigger: 'change' }],
        settle_category_id: [{ required: true, message: '请选择结算类别', trigger: 'change' }]
      }
    }
  },
  computed: {
    currentQuota () {
      const level = this.levelList.find(item => item.id === this.form.regist_level_id)
      return level ? level.regist_quota : '-'
    }
  },
  mounted () {
    const hour = new Date().getHours()
    this.form.noon = hour < 12 ? '上午' : '下午'
    this.loadDictionaries()
  },
  methods: {
    formatMoney,
    loadDictionaries () {
      Promise.all([
        this.$http.get(OUT_URL + '/getAllDeptList'),
        this.$http.get(OUT_URL + '/getRegistLevelList'),
        this.$http.get(OUT_URL + '/getSettleCategory')
      ]).then(([deptResp, levelResp, settleResp]) => {
        this.deptList = deptResp.data || []
        this.levelList = levelResp.data || []
        this.settleList = settleResp.data || []
        if (this.deptList.length) this.form.deptment_id = this.deptList[0].id
        this.selectDefaultLevel()
        if (this.settleList.length) this.form.settle_category_id = this.settleList[0].id
        this.loadMaxCaseNumber()
        this.handleLevelChange()
      }).catch(() => {
        this.$message.error('加载挂号字典失败，请确认 8092 后端已启动')
      })
    },
    selectDefaultLevel () {
      if (this.levelList.length) {
        const normal = this.levelList.find(item => item.regist_name === '普通号')
        this.form.regist_level_id = (normal || this.levelList[0]).id
        this.syncLevelFee()
      }
    },
    loadMaxCaseNumber () {
      this.$http.get(OUT_URL + '/getMaxCaseNumber').then(resp => {
        const max = resp.data == null ? '' : String(resp.data)
        const number = Number(max)
        if (max && !isNaN(number)) {
          this.form.case_number = String(number + 1)
        } else {
          this.form.case_number = '1000001'
        }
      }).catch(() => {})
    },
    syncLevelFee () {
      const level = this.levelList.find(item => item.id === this.form.regist_level_id)
      this.form.regist_money = level ? formatMoney(level.regist_fee) : ''
    },
    calcAge (birthday) {
      if (!birthday) return
      const birth = new Date(birthday)
      const now = new Date()
      let age = now.getFullYear() - birth.getFullYear()
      const m = now.getMonth() - birth.getMonth()
      if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
        age--
      }
      if (age >= 0) {
        this.form.age = String(age)
        this.form.age_type = '年'
      }
    },
    handleDeptChange () {
      this.loadDoctors()
    },
    handleLevelChange () {
      this.syncLevelFee()
      this.loadDoctors()
    },
    handleNoonChange () {
      this.loadDoctors()
    },
    loadDoctors () {
      this.form.employee_id = null
      this.doctorList = []
      this.alreadyCount = 0
      if (!this.form.deptment_id || !this.form.regist_level_id) return
      this.$http.get(OUT_URL + '/getRegistDoctorList', {
        params: {
          deptment_id: this.form.deptment_id,
          regist_level_id: this.form.regist_level_id,
          noon: this.form.noon
        }
      }).then(resp => {
        this.doctorList = resp.data || []
        if (this.doctorList.length === 1) {
          this.form.employee_id = this.doctorList[0].id
          this.refreshCount()
        } else if (this.doctorList.length === 0) {
          this.$message.info('当前科室、号别与午别没有排班医生，请更换条件')
        }
      }).catch(() => {
        this.$message.error('加载坐诊医生失败')
      })
    },
    refreshCount () {
      if (!this.form.employee_id) return
      this.$http.get(OUT_URL + '/getAlreadyRegisterCount', {
        params: {
          noon: this.form.noon,
          employeeId: this.form.employee_id
        }
      }).then(resp => {
        this.alreadyCount = Number(resp.data) || 0
      }).catch(() => {})
    },
    submit () {
      this.$refs.form.validate(valid => {
        if (!valid) return
        if (Number(this.alreadyCount) >= Number(this.currentQuota)) {
          this.$message.warning('该医生当前号别号源已满')
          return
        }
        const payload = Object.assign({}, this.form)
        this.submitting = true
        this.$http.post(OUT_URL + '/addRegister', qs.stringify(payload), {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        }).then(resp => {
          const result = resp.data
          if (result === '添加成功') {
            this.$message.success('挂号成功')
            const keep = {
              deptment_id: this.form.deptment_id,
              regist_level_id: this.form.regist_level_id,
              noon: this.form.noon,
              settle_category_id: this.form.settle_category_id,
              regist_method: this.form.regist_method,
              employee_id: this.form.employee_id
            }
            this.resetFormFields()
            Object.assign(this.form, keep)
            this.loadMaxCaseNumber()
            this.loadDoctors()
            setTimeout(() => {
              if (this.doctorList.length === 1) {
                this.form.employee_id = this.doctorList[0].id
                this.refreshCount()
              }
            }, 400)
          } else {
            this.$message.error(typeof result === 'string' ? result : '挂号失败')
          }
        }).catch(() => {
          this.$message.error('挂号失败，请检查 8092 后端服务')
        }).finally(() => {
          this.submitting = false
        })
      })
    },
    resetFormFields () {
      this.form = {
        case_number: '',
        real_name: '',
        gender: '男',
        card_number: '',
        birthday: '',
        age: '',
        age_type: '年',
        home_address: '',
        noon: this.form.noon,
        deptment_id: this.form.deptment_id,
        regist_level_id: this.form.regist_level_id,
        employee_id: null,
        settle_category_id: this.form.settle_category_id,
        is_book: '否',
        regist_method: this.form.regist_method,
        regist_money: this.form.regist_money
      }
    },
    resetForm () {
      this.resetFormFields()
      this.selectDefaultLevel()
      this.handleDeptChange()
      this.loadMaxCaseNumber()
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
.quota-text {
  color: #606266;
  font-size: 13px;
}
.quota-text b {
  color: #e6a23c;
}
.quota-text.muted {
  color: #c0c4cc;
}
.submit-tip {
  margin-left: 14px;
  color: #909399;
  font-size: 12px;
}
</style>