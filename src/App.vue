<script setup lang="ts">
  import AccountsManager from './components/AccountsManager.vue';
</script>

<template>
  <div id="app">
    <AccountsManager />
  </div>
</template>

<style>
  #app {
    font-family: Inter, Avenir, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    color: #2c3e50;
    padding: 20px 0;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    padding: 0;
    background-color: #ecf0f1;
  }
</style>
