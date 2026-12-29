const CURRENT_HOST = (typeof window !== 'undefined' && window.location && window.location.hostname)
  ? window.location.hostname
  : 'localhost'

export const DRUG_URL = process.env.VUE_APP_DRUG_URL || 'http://' + CURRENT_HOST + ':8091'
export const OUT_URL = process.env.VUE_APP_OUT_URL || 'http://' + CURRENT_HOST + ':8092'

export function formatTime (value) {
  if (!value) return ''
  return String(value).replace('T', ' ').substring(0, 19)
}

export function formatMoney (value) {
  const number = Number(value)
  if (isNaN(number)) return value == null ? '' : value
  return number.toFixed(2)
}

export function getLoginUser () {
  try {
    return JSON.parse(sessionStorage.getItem('loginUser') || '{}')
  } catch (e) {
    return {}
  }
}

export function getHomePath (deptType) {
  const map = {
      财务: '/onsite-registration',
      门诊: '/physician-patient',
      检查: '/check-apply',
      检验: '/inspection-apply',
      处置: '/disposal-apply',
      药房: '/give-medicine',
      root: '/give-medicine'
  }
  return map[deptType] || '/give-medicine'
}

export function stateText (value) {
  const map = {
    1: '已挂号',
    2: '医生接诊',
    3: '看诊结束',
    4: '已退号'
  }
  return map[value] || (value == null ? '' : value)
}

export function stateTagType (value) {
  const map = {
    1: 'warning',
    2: 'primary',
    3: 'success',
    4: 'info'
  }
  return map[value] || 'info'
}

export function orderStateTag (state) {
  if (state === '已开立') return 'info'
  if (state === '已缴费') return 'warning'
  if (state === '执行完成') return 'primary'
  if (state === '已出结果') return 'success'
  if (state === '已发药') return 'success'
  if (state === '已退药' || state === '已退费' || state === '已作废') return 'danger'
  return 'info'
}

export function respMessage (resp, fallback) {
  if (resp && resp.data && resp.data.msg) return resp.data.msg
  return fallback || '操作完成'
}