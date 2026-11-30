<!-- src/App.vue -->
<script setup>

import MainTable from './components/table/MainTable.vue'

</script>

<template>
  <div a class="app-container">
  <MainTable />
  </div>  
</template>

<style scoped>
  .app-container {
    display: flex;
  flex-direction: column;
  min-height: 100%;
  max-height: 100vh;
  min-width: 0;
  }
</style>