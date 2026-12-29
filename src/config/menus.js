// 系统菜单配置
// type 对应数据库 department 表中的 dept_type 字段

const groups = [

  // 挂号收费模块
  {
    type: '财务',
    name: '挂号收费',
    items: [
      '窗口挂号',
      '窗口退号',
      '收费',
      '退费',
      '费用记录查询'
    ]
  },

  // 门诊医生模块
  {
    type: '门诊',
    name: '门诊医生',
    items: [
      '患者查看',
      '医生诊疗',
      '检查申请',
      '检验申请',
      '看诊记录',
      '检查结果',
      '检验结果',
      '门诊确诊',
      '开设处方',
      '处置申请',
      '费用查询'
    ]
  },

  // 检查技师模块
  {
    type: '检查',
    name: '检查管理',
    items: [
      '检查申请查看',
      '患者录入',
      '检查结果录入',
      '检查管理'
    ]
  },

  // 检验技师模块
  {
    type: '检验',
    name: '检验管理',
    items: [
      '检验申请查看',
      '患者录入',
      '检验结果录入',
      '检验管理'
    ]
  },

  // 药房模块
  {
    type: '药房',
    name: '药房管理',
    items: [
      '药库管理',
      '发药',
      '退药',
      '交易记录'
    ]
  },

  // 处置技师模块
  {
    type: '处置',
    name: '处置管理',
    items: [
      '处置申请查看',
      '患者录入',
      '处置录入',
      '处置管理'
    ]
  }
]

// 根据登录用户获取对应菜单
export function menusFor(user) {

  // 未登录或者用户信息不完整
  if (!user || !user.id || !user.realname) {
    return []
  }

  // 管理员显示全部菜单
  if (user.dept_type === 'root' && user.realname === 'root') {
    return groups
  }

  // 普通员工只显示自己岗位的菜单
  return groups.filter(group => group.type === user.dept_type)
}