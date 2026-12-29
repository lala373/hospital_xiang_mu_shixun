import { getLoginUser } from '../utils'

export default {
  data () {
    return {
      registerId: null,
      patientName: ''
    }
  },
  created () {
    const query = this.$route.query || {}
    const storedId = sessionStorage.getItem('currentRegisterId')
    const id = query.register_id || storedId
    if (id) {
      this.registerId = Number(id)
      this.patientName = query.name || sessionStorage.getItem('currentPatientName') || ''
    }
  },
  methods: {
    onPatientChange (patient) {
      if (!patient) {
        this.registerId = null
        this.patientName = ''
        sessionStorage.removeItem('currentRegisterId')
        sessionStorage.removeItem('currentPatientName')
      } else {
        this.registerId = patient.id
        this.patientName = patient.real_name
        sessionStorage.setItem('currentRegisterId', patient.id)
        sessionStorage.setItem('currentPatientName', patient.real_name)
      }
      if (typeof this.afterPatientChange === 'function') {
        this.afterPatientChange(patient)
      }
    },
    currentLoginUser () {
      return getLoginUser()
    }
  }
}