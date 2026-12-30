import Vue from 'vue'
import Router from 'vue-router'
import Login from '../views/Login.vue'
import Layout from '../layout/index.vue'

// 挂号收费
import OnsiteRegistration from '../views/registration/onsite_registration.vue'
import RegistrationRecord from '../views/registration/registration_record.vue'
import ExpenseCharge from '../views/registration/expense_charge.vue'
import ExpenseRefund from '../views/registration/expense_refund.vue'
import ExpenseManage from '../views/registration/expense_manage.vue'

// 门诊医生
import PhysicianPatient from '../views/physician/physician_patient.vue'
import HomeMedicalRecord from '../views/physician/home_medical_record.vue'
import CheckRequest from '../views/physician/check_request.vue'
import InspectionRequest from '../views/physician/inspection_request.vue'
import DisposalRequest from '../views/physician/disposal_request.vue'
import WritePrescription from '../views/physician/write_prescription.vue'
import CheckResults from '../views/physician/check_results.vue'
import InspectionResults from '../views/physician/inspection_results.vue'
import OutpatientDiagnosis from '../views/physician/outpatient_diagnosis.vue'
import PhysicianHistory from '../views/physician/physician_history.vue'
import PhysicianExpenseQuery from '../views/physician/expense_query.vue'

// 检查管理
import CheckApply from '../views/check/check_apply.vue'
import CheckPatient from '../views/check/check_patient.vue'
import CheckInput from '../views/check/check_input.vue'
import CheckManage from '../views/check/check_manage.vue'

// 检验管理
import InspectionApply from '../views/inspection/inspection_apply.vue'
import InspectionPatient from '../views/inspection/inspection_patient.vue'
import InspectionInput from '../views/inspection/inspection_input.vue'
import InspectionManage from '../views/inspection/inspection_manage.vue'

// 处置管理
import DisposalApply from '../views/disposal/disposal_apply.vue'
import DisposalPatient from '../views/disposal/disposal_patient.vue'
import DisposalInput from '../views/disposal/disposal_input.vue'
import DisposalManage from '../views/disposal/disposal_manage.vue'

// 药房管理
import GiveMedicine from '../views/drugstore/give_medicine.vue'
import DrugStorage from '../views/drugstore/drug_storage.vue'
import RefundMedicine from '../views/drugstore/refund_medicine.vue'
import TranHistory from '../views/drugstore/tran_history.vue'

// 超级管理员
import AdminOnDutyDoctors from '../views/admin/on_duty_doctors.vue'

Vue.use(Router)

export default new Router({
  routes: [
    { path: '/', name: '登录', component: Login, hidden: true, meta: { isLogin: false } },
    { path: '/login', name: '登录页', component: Login, hidden: true, meta: { isLogin: false } },
    { path: '/home', name: '首页', component: Layout, hidden: true, redirect: '/give-medicine', meta: { isLogin: true } },

    {
      path: '/registration',
      name: '挂号收费',
      iconCls: 'el-icon-bank-card',
      meta: { type: '财务' },
      component: Layout,
      redirect: '/onsite-registration',
      children: [
        { path: '/onsite-registration', name: '窗口挂号', component: OnsiteRegistration, meta: { isLogin: true } },
        { path: '/registration_record', name: '窗口退号', component: RegistrationRecord, meta: { isLogin: true } },
        { path: '/expense_charge', name: '收费', component: ExpenseCharge, meta: { isLogin: true } },
        { path: '/expense_refund', name: '退费', component: ExpenseRefund, meta: { isLogin: true } },
        { path: '/expense_manage', name: '费用记录查询', component: ExpenseManage, meta: { isLogin: true } }
      ]
    },

    {
      path: '/physician',
      name: '门诊医生',
      iconCls: 'el-icon-user',
      meta: { type: '门诊' },
      component: Layout,
      redirect: '/physician-patient',
      children: [
        { path: '/physician-patient', name: '患者查看', component: PhysicianPatient, meta: { isLogin: true } },
        { path: '/home_medical_record', name: '医生诊疗', component: HomeMedicalRecord, meta: { isLogin: true } },
        { path: '/check_request', name: '检查申请', component: CheckRequest, meta: { isLogin: true } },
        { path: '/inspection_request', name: '检验申请', component: InspectionRequest, meta: { isLogin: true } },
        { path: '/disposal_request', name: '处置申请', component: DisposalRequest, meta: { isLogin: true } },
        { path: '/write_prescription', name: '开设处方', component: WritePrescription, meta: { isLogin: true } },
        { path: '/check_results', name: '检查结果', component: CheckResults, meta: { isLogin: true } },
        { path: '/inspection_results', name: '检验结果', component: InspectionResults, meta: { isLogin: true } },
        { path: '/outpatient_diagnosis', name: '门诊确诊', component: OutpatientDiagnosis, meta: { isLogin: true } },
        { path: '/physician_history', name: '看诊记录', component: PhysicianHistory, meta: { isLogin: true } },
        { path: '/expense_query', name: '费用查询', component: PhysicianExpenseQuery, meta: { isLogin: true } }
      ]
    },

    {
      path: '/check',
      name: '检查管理',
      iconCls: 'el-icon-search',
      meta: { type: '检查' },
      component: Layout,
      redirect: '/check-apply',
      children: [
        { path: '/check-apply', name: '检查申请单', component: CheckApply, meta: { isLogin: true, title: '检查申请' } },
        { path: '/check-patient', name: '检查患者录入', component: CheckPatient, meta: { isLogin: true, title: '检查患者录入' } },
        { path: '/check-input', name: '检查结果录入', component: CheckInput, meta: { isLogin: true, title: '检查结果录入' } },
        { path: '/check-manage', name: '检查管理列表', component: CheckManage, meta: { isLogin: true, title: '检查管理' } }
      ]
    },

    {
      path: '/inspection',
      name: '检验管理',
      iconCls: 'el-icon-s-data',
      meta: { type: '检验' },
      component: Layout,
      redirect: '/inspection-apply',
      children: [
        { path: '/inspection-apply', name: '检验申请单', component: InspectionApply, meta: { isLogin: true, title: '检验申请' } },
        { path: '/inspection-patient', name: '检验患者录入', component: InspectionPatient, meta: { isLogin: true, title: '检验患者录入' } },
        { path: '/inspection-input', name: '检验结果录入', component: InspectionInput, meta: { isLogin: true, title: '检验结果录入' } },
        { path: '/inspection-manage', name: '检验管理列表', component: InspectionManage, meta: { isLogin: true, title: '检验管理' } }
      ]
    },

    {
      path: '/disposal',
      name: '处置管理',
      iconCls: 'el-icon-first-aid-kit',
      meta: { type: '处置' },
      component: Layout,
      redirect: '/disposal-apply',
      children: [
        { path: '/disposal-apply', name: '处置申请单', component: DisposalApply, meta: { isLogin: true, title: '处置申请' } },
        { path: '/disposal-patient', name: '处置患者录入', component: DisposalPatient, meta: { isLogin: true, title: '处置患者录入' } },
        { path: '/disposal-input', name: '处置结果录入', component: DisposalInput, meta: { isLogin: true, title: '处置结果录入' } },
        { path: '/disposal-manage', name: '处置管理列表', component: DisposalManage, meta: { isLogin: true, title: '处置管理' } }
      ]
    },

    {
      path: '/drugstore',
      name: '药房管理',
      iconCls: 'el-icon-s-shop',
      meta: { type: '药房' },
      component: Layout,
      redirect: '/give-medicine',
      children: [
        { path: '/give-medicine', name: '门诊发药', component: GiveMedicine, meta: { isLogin: true } },
        { path: '/drug-storage', name: '药库查询', component: DrugStorage, meta: { isLogin: true } },
        { path: '/refund_medicine', name: '门诊退药', component: RefundMedicine, meta: { isLogin: true } },
        { path: '/tran-history', name: '药房交易记录', component: TranHistory, meta: { isLogin: true } }
      ]
    },

    {
      path: '/admin',
      name: '超级管理员',
      iconCls: 'el-icon-s-custom',
      meta: { type: 'root' },
      component: Layout,
      redirect: '/admin-onduty',
      children: [
        { path: '/admin-onduty', name: '医生坐诊', component: AdminOnDutyDoctors, meta: { isLogin: true, rootOnly: true, title: '医生坐诊' } }
      ]
    }
  ]
})