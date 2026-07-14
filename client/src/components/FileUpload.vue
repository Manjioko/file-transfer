<script setup>
import { ref } from 'vue'

const emit = defineEmits(['uploaded'])
const dragging = ref(false)
const uploading = ref(false)

function onDragOver(e) {
  e.preventDefault()
  dragging.value = true
}

function onDragLeave() {
  dragging.value = false
}

async function handleFiles(fileList) {
  dragging.value = false
  if (fileList.length === 0) return

  const form = new FormData()
  for (const f of fileList) {
    form.append('files', f)
  }

  uploading.value = true
  try {
    const res = await fetch('/api/upload', { method: 'POST', body: form })
    const data = await res.json()
    if (res.ok) emit('uploaded', data)
  } catch (e) {
    alert('Upload failed: ' + e.message)
  } finally {
    uploading.value = false
  }
}

function onDrop(e) {
  e.preventDefault()
  handleFiles(e.dataTransfer.files)
}

function onInput(e) {
  handleFiles(e.target.files)
  e.target.value = ''
}
</script>

<template>
  <div
    class="dropzone"
    :class="{ dragging, uploading }"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <div class="dropzone-inner">
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
      <p v-if="uploading">上传中...</p>
      <p v-else>拖拽文件到此处，或点击选择文件</p>
      <label class="btn">选择文件
        <input type="file" multiple @change="onInput" hidden />
      </label>
    </div>
  </div>
</template>

<style scoped>
.dropzone {
  border: 2px dashed #334155;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  transition: border-color 0.2s, background 0.2s;
  margin-bottom: 24px;
}

.dropzone.dragging {
  border-color: #38bdf8;
  background: rgba(56, 189, 248, 0.05);
}

.dropzone.uploading {
  opacity: 0.6;
  pointer-events: none;
}

.icon {
  width: 40px;
  height: 40px;
  color: #64748b;
  margin-bottom: 12px;
}

.dropzone p {
  color: #94a3b8;
  font-size: 14px;
  margin-bottom: 12px;
}

.btn {
  display: inline-block;
  padding: 8px 20px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 8px;
  color: #e2e8f0;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.btn:hover {
  background: #334155;
}

@media (max-width: 640px) {
  .dropzone {
    padding: 28px 16px;
    border-radius: 10px;
  }

  .dropzone p {
    font-size: 13px;
  }

  .btn {
    display: block;
    padding: 12px 20px;
    font-size: 16px;
  }
}
</style>
