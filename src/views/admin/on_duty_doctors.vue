<template>
  <div class="duty-page">
    <el-card shadow="never" class="hero-card">
      <div class="hero-main">
        <div class="hero-kicker">SUPER ADMIN · DUTY BOARD</div>
        <div class="hero-title">医生坐诊看板</div>
        <div class="hero-desc">依据门诊医生的排班规则与当前时间自动计算，展示此刻正在坐诊的医生名单。</div>
        <div class="hero-meta">
          <span><i class="el-icon-time"></i> 数据时间：{{ data.updatedAt || '-' }}</span>
          <span><i class="el-icon-date"></i> {{ data.date || '-' }} {{ data.weekday || '' }}</span>
          <span><i class="el-icon-sunny"></i> 当前时段：{{ data.currentNoon || '-' }}</span>
        </div>
      </div>
      <div class="hero-slot">
        <div class="slot-label">{{ activeLabel }}</div>
        <div class="slot-number">{{ data.total || 0 }}</div>
        <div class="slot-unit">位门诊医生坐诊</div>
      </div>
    </el-card>

    <div class="stat-row">
      <el-card shadow="never" class="stat-card">
        <div class="stat-icon cyan"><i class="el-icon-user"></i></div>
        <div class="stat-info">
          <div class="stat-num">{{ data.total || 0 }}</div>
          <div class="stat-label">{{ activeLabel }}坐诊医生</div>
        </div>
      </el-card>
      <el-card shadow="never" class="stat-card">
        <div class="stat-icon green"><i class="el-icon-sunny"></i></div>
        <div class="stat-info">
          <div class="stat-num">{{ data.morningCount || 0 }}</div>
          <div class="stat-label">今日上午排班医生</div>
        </div>
      </el-card>
      <el-card shadow="never" class="stat-card">
        <div class="stat-icon blue"><i class="el-icon-moon"></i></div>
        <div class="stat-info">
          <div class="stat-num">{{ data.afternoonCount || 0 }}</div>
          <div class="stat-label">今日下午排班医生</div>
        </div>
      </el-card>
    </div>

    <el-card shadow="never">
      <div slot="header" class="card-header duty-header">
        <div class="header-text">
          <span class="card-title">坐诊医生名单</span>
          <span class="card-tip">数据来自员工、科室与排班表；每 30 秒自动刷新</span>
        </div>
        <div class="header-actions">
          <el-radio-group v-model="filter" size="small" @change="handleFilterChange">
            <el-radio-button label="current">当前时段</el-radio-button>
            <el-radio-button label="上午">上午</el-radio-button>
            <el-radio-button label="下午">下午</el-radio-button>
          </el-radio-group>
          <el-button size="small" icon="el-icon-refresh" :loading="loading" @click="load(false)">刷新</el-button>
        </div>
      </div>

      <el-alert
        v-if="!loading && (data.doctors || []).length === 0"
        :title="'当前查询条件下暂无坐诊医生，可切换查看今日上午 / 下午排班。'"
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 14px"
      />

      <el-table v-loading="loading" :data="data.doctors || []" border stripe style="width: 100%" empty-text="当前时段暂无坐诊医生">
        <el-table-column label="医生" min-width="150">
          <template slot-scope="scope">
            <div class="doctor-cell">
              <span class="doctor-avatar">{{ (scope.row.realname || '医').charAt(0) }}</span>
              <span class="doctor-name">{{ scope.row.realname || '-' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="dept_name" label="所在科室" min-width="170" show-overflow-tooltip />
        <el-table-column label="号别" width="130" align="center">
          <template slot-scope="scope">
            <el-tag size="mini" effect="plain">{{ scope.row.regist_name || '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="挂号费" width="110" align="right">
          <template slot-scope="scope">¥{{ formatMoney(scope.row.regist_fee) }}</template>
        </el-table-column>
        <el-table-column prop="rule_name" label="排班规则" min-width="190" show-overflow-tooltip />
        <el-table-column label="状态" width="110" align="center">
          <template>
            <el-tag size="mini" type="success" effect="light">坐诊中</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import { OUT_URL, formatMoney } from '../../utils'

export default {
  name: 'AdminOnDutyDoctors',
  data () {
    return {
      loading: false,
      filter: 'current',
      timer: null,
      data: {
        date: '',
        weekday: '',
        currentNoon: '',
        noon: '',
        morningCount: 0,
        afternoonCount: 0,
        total: 0,
        updatedAt: '',
        doctors: []
      }
    }
  },
  computed: {
    activeLabel () {
      const noon = this.filter === 'current' ? this.data.currentNoon : this.filter
      if (this.filter === 'current') return '当前时段（' + (noon || '-') + '）'
      return '今日' + (noon || '')
    }
  },
  mounted () {
    this.load(false)
    this.timer = setInterval(() => {
      if (this.filter === 'current') this.load(true)
    }, 30000)
    window.addEventListener('focus', this.onFocus)
  },
  beforeDestroy () {
    if (this.timer) clearInterval(this.timer)
    window.removeEventListener('focus', this.onFocus)
  },
  methods: {
    formatMoney,
    onFocus () {
      if (this.filter === 'current') this.load(true)
    },
    load (silent) {
      if (!silent) this.loading = true
      const params = {}
      if (this.filter !== 'current') params.noon = this.filter
      this.$http.get(OUT_URL + '/getOnDutyDoctors', { params }).then(resp => {
        const d = resp.data || {}
        this.data = {
          date: d.date || '',
          weekday: d.weekday || '',
          currentNoon: d.currentNoon || '',
          noon: d.noon || '',
          morningCount: Number(d.morningCount) || 0,
          afternoonCount: Number(d.afternoonCount) || 0,
          total: Number(d.total) || 0,
          updatedAt: d.updatedAt || '',
          doctors: Array.isArray(d.doctors) ? d.doctors : []
        }
        if (this.filter === 'current') this.filter = 'current'
      }).catch(() => {
        if (!silent) this.$message.error('加载坐诊医生失败，请确认 8092 后端已启动')
      }).finally(() => {
        this.loading = false
      })
    },
    handleFilterChange () {
      this.load(false)
    }
  }
}
</script>

<style scoped>
.duty-page {
  min-height: 100%;
}
.hero-card ::v-deep .el-card__body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 28px;
  background:
    radial-gradient(ellipse at 95% 10%, rgba(143, 192, 209, 0.2) 0%, rgba(143, 192, 209, 0) 46%),
    linear-gradient(135deg, #ffffff 0%, #f5fbfc 100%);
}
.hero-kicker {
  color: #94aab5;
  font-size: 10px;
  letter-spacing: 1.6px;
}
.hero-title {
  margin-top: 8px;
  color: #274450;
  font-size: 25px;
  font-weight: 600;
  letter-spacing: 0.6px;
}
.hero-desc {
  margin-top: 8px;
  color: #6d8793;
  font-size: 13px;
}
.hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  margin-top: 16px;
  color: #748e99;
  font-size: 12.5px;
}
.hero-meta i {
  margin-right: 4px;
  color: #5d9db7;
}
.hero-slot {
  min-width: 190px;
  padding: 18px 22px;
  text-align: center;
  border: 1px solid #cfe4ec;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.8);
  box-shadow: 0 8px 22px rgba(63, 127, 153, 0.07);
}
.slot-label {
  color: #6f8a96;
  font-size: 12px;
}
.slot-number {
  margin-top: 5px;
  color: #3f809c;
  font-size: 38px;
  font-weight: 600;
  line-height: 1.1;
}
.slot-unit {
  margin-top: 4px;
  color: #92a7b1;
  font-size: 11.5px;
}
.stat-row {
  display: flex;
  gap: 16px;
  margin: 16px 0;
}
.stat-card {
  flex: 1;
}
.stat-card ::v-deep .el-card__body {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
}
.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  font-size: 20px;
}
.stat-icon.cyan {
  color: #3f809c;
  background: #eaf4f8;
}
.stat-icon.green {
  color: #678b7c;
  background: #edf5f1;
}
.stat-icon.blue {
  color: #5b83a6;
  background: #edf3f9;
}
.stat-num {
  color: #274450;
  font-size: 26px;
  font-weight: 600;
  line-height: 1.1;
}
.stat-label {
  margin-top: 5px;
  color: #899ea9;
  font-size: 12.5px;
}
.duty-header {
  align-items: center;
  justify-content: space-between;
}
.header-text {
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.doctor-cell {
  display: flex;
  align-items: center;
  gap: 9px;
}
.doctor-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: #3f809c;
  background: #e8f4f8;
  font-size: 12px;
  font-weight: 600;
}
.doctor-name {
  color: #345361;
  font-weight: 600;
}
@media (max-width: 900px) {
  .hero-card ::v-deep .el-card__body {
    flex-direction: column;
    align-items: stretch;
  }
  .stat-row {
    flex-direction: column;
  }
  .duty-header {
    align-items: flex-start;
  }
}
</style>