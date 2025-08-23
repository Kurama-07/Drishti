
import React, { useEffect, useRef, useState } from 'react'
import { API_BASE } from './config'

type Det = { label: string; confidence: number; box_xyxy: number[] }

const speak = (text: string) => {
  if ('speechSynthesis' in window) {
    const utter = new SpeechSynthesisUtterance(text)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utter)
  }
}

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [caption, setCaption] = useState<string>('')
  const [ocr, setOcr] = useState<string>('')
  const [dets, setDets] = useState<Det[]>([])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    (async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      if (videoRef.current) videoRef.current.srcObject = stream
    })()
  }, [])

  const captureBlob = async (): Promise<Blob> => {
    const video = videoRef.current!
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    return await new Promise((resolve) => canvas.toBlob(b => resolve(b!), 'image/jpeg', 0.9))
  }

  const postImage = async (url: string) => {
    const blob = await captureBlob()
    const form = new FormData()
    form.append('image', blob, 'frame.jpg')
    const res = await fetch(url, { method: 'POST', body: form })
    if (!res.ok) throw new Error(await res.text())
    return res.json()
  }

  const runAll = async () => {
    try {
      setBusy(true)
      const [cap, ocrRes, detRes] = await Promise.all([
        postImage(`${API_BASE}/api/caption`),
        postImage(`${API_BASE}/api/ocr`),
        postImage(`${API_BASE}/api/detect`),
      ])
      setCaption(cap.caption || '')
      setOcr(ocrRes.text || '')
      setDets(detRes.detections || [])
      const spoken = [cap.caption, ocrRes.text].filter(Boolean).join('. ')
      if (spoken) speak(spoken)
    } catch (e) {
      console.error(e)
      alert('Error contacting backend. Is it running?')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: '20px auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>AI Accessibility Glasses</h1>
      <p>Point your camera and press "Describe Scene".</p>

      <video ref={videoRef} autoPlay playsInline style={{ width: '100%', borderRadius: 12, border: '1px solid #ddd' }} />
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div style={{ marginTop: 12 }}>
        <button onClick={runAll} disabled={busy} style={{ padding: '10px 16px', fontSize: 16 }}>
          {busy ? 'Analyzing…' : 'Describe Scene'}
        </button>
      </div>

      <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ padding: 12, border: '1px solid #eee', borderRadius: 8 }}>
          <h3>Caption</h3>
          <p>{caption || '—'}</p>
        </div>
        <div style={{ padding: 12, border: '1px solid #eee', borderRadius: 8 }}>
          <h3>OCR</h3>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{ocr || '—'}</pre>
        </div>
      </div>

      <div style={{ marginTop: 16, padding: 12, border: '1px solid #eee', borderRadius: 8 }}>
        <h3>Detections</h3>
        {dets.length === 0 ? <p>—</p> : (
          <ul>
            {dets.map((d, i) => (
              <li key={i}>{d.label} ({(d.confidence*100).toFixed(1)}%)</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
