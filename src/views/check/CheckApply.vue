<!-- ① template 页面结构 -->
<template>
  <section v-loading="loading">

    <!-- 页面标题 -->
    <h3>检查申请查看</h3>

    
    <div class="stats">

      <div>
        今日待检查
        <strong>{{ waiting }}</strong>
        人次
      </div>

      <div>
        执行完成 · 待录结果
        <strong>{{ finished }}</strong>
        人次
      </div>

    </div>

    <!-- 查询条件 -->
    <el-form
      inline
      size="small"
      @submit.native.prevent="search"
    >

      <el-form-item label="病历号">
        <el-input
          v-model.trim="form.case_number"
          placeholder="请输入病历号"
          clearable
        />
      </el-form-item>

      <el-form-item label="患者姓名">
        <el-input
          v-model.trim="form.real_name"
          placeholder="请输入患者姓名"
          clearable
        />
      </el-form-item>

      <el-form-item>

        <el-button
          type="primary"
          native-type="submit"
          icon="el-icon-search"
        >
          查询
        </el-button>

        <el-button
          icon="el-icon-refresh"
          @click="reset"
        >
          重置
        </el-button>

      </el-form-item>

    </el-form>

    <!-- 查询失败提示 -->
    <el-alert
      v-if="error"
      type="error"
      :title="error"
      :closable="false"
    />

    <template v-else>

      <!-- 患者信息表格 -->
      <el-table
        :data="rows"
        row-key="id"
        stripe
        border
        empty-text="没有符合条件的待检查患者"
      >

        <el-table-column
          prop="case_number"
          label="病历号"
        />

        <el-table-column
          prop="real_name"
          label="患者姓名"
        />

        <el-table-column
          label="就诊时间"
          min-width="180"
        >
          <template slot-scope="{ row }">
            {{ formatTime(row.visit_date) }}
          </template>
        </el-table-column>

      </el-table>

      <!-- 分页组件 -->
      <el-pagination
        :current-page="page"
        :page-size="10"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="load"
      />

    </template>

  </section>
</template>

<!-- ② script 业务逻辑 -->
 <script>
import axios from 'axios'

// 配置门诊后端服务地址
const api = axios.create({
  baseURL: process.env.VUE_APP_OUTPATIENT_URL ||
    'http://127.0.0.1:8092',
  timeout: 8000
})

export default {

  name: 'CheckApply',

  data() {
    return {

      // 查询条件
      form: {
        case_number: '',
        real_name: ''
      },

      // 已提交的查询条件
      filters: {},

      // 患者列表
      rows: [],

      // 符合查询条件的总记录数
      total: 0,

      // 当前页码
      page: 1,

      // 等待检查人次
      waiting: '—',

      // 执行完成人次
      finished: '—',

      // 加载状态
      loading: false,

      // 错误信息
      error: ''
    }
  },

  // 页面加载完成后自动查询
  mounted() {
    this.search()
  },

  methods: {

    // 查询患者
    search() {

      if (this.loading) return

      this.filters = {
        ...this.form
      }

      this.load(1)
    },

    // 重置查询条件
    reset() {

      this.form = {
        case_number: '',
        real_name: ''
      }

      this.search()
    },

    // 格式化就诊时间
    formatTime(value) {

      if (!value) return '—'

      return new Date(value).toLocaleString('zh-CN', {
        timeZone: 'Asia/Shanghai',
        hour12: false
      })
    },

    // 加载患者列表和统计数据
    async load(page) {

      if (this.loading) return

      this.loading = true
      this.error = ''

      try {

        // 构造查询参数
        const params = {

          ...this.filters,

          nowPageNumber: page,

          pageSize: 10
        }

        // 同时调用三个后端接口
        const [list, wait, finish] = await Promise.all([

          // 查询等待检查患者
          api.get('/getWaitCheck', {
            params
          }),

          // 查询等待检查人次
          api.get('/getWaitCheckCount'),

          // 查询执行完成人次
          api.get('/getFinishCheckCount')

        ])

        // 判断返回的数据格式
        if (
          list.data.status !== 'success' ||
          !Array.isArray(list.data.list)
        ) {
          throw new Error('列表返回异常')
        }

        // 保存当前页码
        this.page = page

        // 保存患者列表
        this.rows = list.data.list

        // 保存总记录数
        this.total = list.data.totalCount

        // 保存等待检查人次
        this.waiting = wait.data

        // 保存执行完成人次
        this.finished = finish.data

      } catch {

        this.waiting = this.finished = '—'

        this.error =
          '查询失败，请检查8092服务和数据库连接，再点击查询。'

      } finally {

        this.loading = false

      }
    }
  }
}
</script>

<!-- ③ style 页面样式 -->
 <style scoped>

/* 统计区域 */
.stats {
  display: flex;
  gap: 16px;
  margin: 16px 0 24px;
}

/* 待检查统计卡片 */
.stats div {
  flex: 1;
  background: #edf5ff;
  padding: 18px;
  border-radius: 8px;
}

/* 执行完成统计卡片 */
.stats div + div {
  background: #e8f7f2;
}

/* 统计数字 */
.stats strong {
  font-size: 26px;
  margin: 0 6px;
}

/* 分页区域 */
.el-pagination {
  margin-top: 16px;
  text-align: right;
}

</style>

