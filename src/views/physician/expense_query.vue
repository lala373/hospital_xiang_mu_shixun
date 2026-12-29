<template>
  <expense-page mode="all" />
</template>

<script>
import ExpensePage from '../../components/ExpensePage.vue'

export default {
  name: 'PhysicianExpenseQuery',
  components: { ExpensePage }
}
</script>