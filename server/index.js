const express = require('express')
const multer = require('multer')
const cors = require('cors')
const { v4: uuidv4 } = require('uuid')
const path = require('path')
const fs = require('fs')

const app = express()
const PORT = process.env.PORT || 3000
const UPLOADS_DIR = path.join(__dirname, 'uploads')
const METADATA_FILE = path.join(UPLOADS_DIR, '.metadata.json')

app.use(cors())
app.use(express.json())

// Ensure uploads dir exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}

// Load metadata
function loadMetadata() {
  try {
    if (fs.existsSync(METADATA_FILE)) {
      return JSON.parse(fs.readFileSync(METADATA_FILE, 'utf-8'))
    }
  } catch (_) {}
  return []
}

function saveMetadata(meta) {
  fs.writeFileSync(METADATA_FILE, JSON.stringify(meta, null, 2))
}

// Multer config
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, uuidv4() + ext)
  },
})

const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 * 1024 } }) // 2GB

// Upload
app.post('/api/upload', upload.array('files', 20), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' })
  }

  const meta = loadMetadata()
  const now = new Date().toISOString()

  const added = req.files.map((f) => {
    const entry = {
      id: path.parse(f.filename).name,
      name: f.originalname,
      size: f.size,
      type: f.mimetype,
      filename: f.filename,
      createdAt: now,
    }
    meta.push(entry)
    return { id: entry.id, name: entry.name, size: entry.size, type: entry.type }
  })

  saveMetadata(meta)
  res.json(added)
})

// List files
app.get('/api/files', (_req, res) => {
  const meta = loadMetadata()
  // Filter out entries whose files no longer exist
  const valid = meta.filter((f) => fs.existsSync(path.join(UPLOADS_DIR, f.filename)))
  if (valid.length !== meta.length) saveMetadata(valid)
  res.json(valid)
})

// Preview (inline)
app.get('/api/preview/:id', (req, res) => {
  const meta = loadMetadata()
  const entry = meta.find((f) => f.id === req.params.id)
  if (!entry) return res.status(404).json({ error: 'File not found' })

  const filePath = path.join(UPLOADS_DIR, entry.filename)
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing' })

  res.setHeader('Content-Disposition', 'inline')
  res.setHeader('Content-Type', entry.type)
  fs.createReadStream(filePath).pipe(res)
})

// Download (attachment)
app.get('/api/download/:id', (req, res) => {
  const meta = loadMetadata()
  const entry = meta.find((f) => f.id === req.params.id)
  if (!entry) return res.status(404).json({ error: 'File not found' })

  const filePath = path.join(UPLOADS_DIR, entry.filename)
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing' })

  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(entry.name)}`)
  res.setHeader('Content-Type', entry.type)
  fs.createReadStream(filePath).pipe(res)
})

// Delete
app.delete('/api/files/:id', (req, res) => {
  const meta = loadMetadata()
  const idx = meta.findIndex((f) => f.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'File not found' })

  const filePath = path.join(UPLOADS_DIR, meta[idx].filename)
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath)

  meta.splice(idx, 1)
  saveMetadata(meta)
  res.json({ ok: true })
})

// Serve static frontend in production
const clientDist = path.join(__dirname, '..', 'client', 'dist')
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.use((_req, res) => res.sendFile(path.join(clientDist, 'index.html')))
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`)
})
