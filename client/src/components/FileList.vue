<script setup>
import { ref } from 'vue'

const props = defineProps({ files: { type: Array, default: () => [] } })
const emit = defineEmits(['remove'])

const preview = ref(null) // { id, type, url }

const COPY_TIMEOUTS = {}

function fileIcon(type) {
  if (type.startsWith('image/')) return '🖼️'
  if (type.startsWith('video/')) return '🎬'
  if (type.startsWith('audio/')) return '🎵'
  if (type.includes('pdf')) return '📄'
  if (type.includes('zip') || type.includes('rar') || type.includes('tar')) return '📦'
  return '📁'
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
}

function downloadUrl(id) {
  return window.location.origin + '/api/download/' + id
}

function previewUrl(id) {
  return '/api/preview/' + id
}

async function copyLink(id) {
  try {
    await navigator.clipboard.writeText(downloadUrl(id))
    COPY_TIMEOUTS[id] = true
    setTimeout(() => { COPY_TIMEOUTS[id] = false }, 2000)
  } catch {
    // Fallback
    const input = document.createElement('input')
    input.value = downloadUrl(id)
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    document.body.removeChild(input)
    COPY_TIMEOUTS[id] = true
    setTimeout(() => { COPY_TIMEOUTS[id] = false }, 2000)
  }
}

function openPreview(file) {
  preview.value = { id: file.id, type: file.type, url: previewUrl(file.id) }
}

function closePreview() {
  preview.value = null
}

async function removeFile(id) {
  if (!confirm('确定要删除这个文件吗？')) return
  await fetch('/api/files/' + id, { method: 'DELETE' })
  emit('remove')
}
</script>

<template>
  <div v-if="files.length === 0" class="empty">暂无文件，上传一个开始使用</div>

  <div class="grid" v-else>
    <div class="card" v-for="f in files" :key="f.id">
      <div class="preview" @click="openPreview(f)">
        <img
          v-if="f.type.startsWith('image/')"
          :src="previewUrl(f.id)"
          :alt="f.name"
          loading="lazy"
        />
        <video
          v-else-if="f.type.startsWith('video/')"
          :src="previewUrl(f.id)"
          muted
          preload="metadata"
        ></video>
        <span class="file-icon" v-else>{{ fileIcon(f.type) }}</span>
      </div>

      <div class="info">
        <div class="name" :title="f.name">{{ f.name }}</div>
        <div class="meta">{{ formatSize(f.size) }}</div>
      </div>

      <div class="actions">
        <button @click="copyLink(f.id)" class="action-btn">
          {{ COPY_TIMEOUTS[f.id] ? '已复制' : '复制链接' }}
        </button>
        <a :href="downloadUrl(f.id)" class="action-btn primary">下载</a>
        <button @click="removeFile(f.id)" class="action-btn danger">删除</button>
      </div>
    </div>
  </div>

  <!-- Preview Modal -->
  <Teleport to="body">
    <div v-if="preview" class="modal-overlay" @click.self="closePreview">
      <div class="modal-content">
        <button class="modal-close" @click="closePreview">&times;</button>
        <img v-if="preview.type.startsWith('image/')" :src="preview.url" />
        <video
          v-else-if="preview.type.startsWith('video/')"
          :src="preview.url"
          controls
          autoplay
        ></video>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.empty {
  text-align: center;
  color: #64748b;
  padding: 48px 0;
  font-size: 14px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.2s;
}

.card:hover {
  border-color: #475569;
}

.preview {
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f172a;
  cursor: pointer;
  overflow: hidden;
}

.preview img,
.preview video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.file-icon {
  font-size: 48px;
}

.info {
  padding: 10px 12px 4px;
}

.name {
  font-size: 13px;
  color: #e2e8f0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.meta {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.actions {
  display: flex;
  gap: 4px;
  padding: 8px 12px 12px;
}

.action-btn {
  flex: 1;
  padding: 6px 0;
  font-size: 12px;
  border: 1px solid #334155;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
  text-align: center;
  text-decoration: none;
  display: inline-block;
  transition: background 0.15s;
}

.action-btn:hover {
  background: #334155;
}

.action-btn.primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.action-btn.primary:hover {
  background: #1d4ed8;
}

.action-btn.danger {
  color: #ef4444;
}

.action-btn.danger:hover {
  background: rgba(239, 68, 68, 0.1);
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
}

.modal-content img,
.modal-content video {
  max-width: 90vw;
  max-height: 90vh;
  border-radius: 8px;
}

.modal-close {
  position: absolute;
  top: -36px;
  right: 0;
  background: none;
  border: none;
  color: #fff;
  font-size: 28px;
  cursor: pointer;
  line-height: 1;
}

@media (max-width: 640px) {
  .empty {
    padding: 40px 0;
    font-size: 13px;
  }

  .grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .preview {
    height: 200px;
  }

  .info {
    padding: 12px 14px 6px;
  }

  .name {
    font-size: 14px;
  }

  .meta {
    font-size: 12px;
  }

  .actions {
    padding: 8px 14px 14px;
    gap: 6px;
  }

  .action-btn {
    padding: 10px 0;
    font-size: 14px;
    border-radius: 8px;
  }

  .modal-close {
    top: -40px;
    right: 8px;
    font-size: 36px;
    padding: 8px;
  }
}
</style>
