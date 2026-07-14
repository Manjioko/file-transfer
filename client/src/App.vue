<script setup>
import { ref, onMounted } from 'vue'
import FileUpload from './components/FileUpload.vue'
import FileList from './components/FileList.vue'

const files = ref([])

async function fetchFiles() {
  const res = await fetch('/api/files')
  files.value = await res.json()
}

async function onUploaded(newFiles) {
  files.value = [...newFiles, ...files.value]
}

onMounted(fetchFiles)
</script>

<template>
  <div class="app">
    <header>
      <h1>文件传输</h1>
      <span class="subtitle">跨设备文件共享</span>
    </header>
    <FileUpload @uploaded="onUploaded" />
    <FileList :files="files" @remove="fetchFiles" />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #0f172a;
  color: #e2e8f0;
  min-height: 100vh;
}

.app {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px 16px;
}

header {
  text-align: center;
  margin-bottom: 32px;
}

header h1 {
  font-size: 28px;
  font-weight: 700;
  color: #f1f5f9;
}

header .subtitle {
  font-size: 14px;
  color: #94a3b8;
  margin-top: 4px;
  display: inline-block;
}

@media (max-width: 640px) {
  .app {
    padding: 16px 12px;
  }

  header {
    margin-bottom: 20px;
  }

  header h1 {
    font-size: 22px;
  }

  header .subtitle {
    font-size: 13px;
  }
}
</style>
