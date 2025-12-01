# UGC Affiliate App — Ready-to-Deploy Template (Next.js + Serverless API)

> Single-file preview for the UI is a React component. Below is a full minimal Next.js project you can copy/paste into a repo and deploy to Vercel. It includes:
>
>- Frontend (pages/index.js) — React + Tailwind UI where user inputs product, tone, platform, and can either generate locally (simple rule-based) or call the serverless API to use OpenAI.
>- Serverless API (pages/api/generate.js) — calls OpenAI's Chat Completions (or compatible) using `OPENAI_API_KEY` from environment variables.
>- README deployment instructions (how to deploy to Vercel and set env vars).

---

## File: package.json

```json
{
  "name": "ugc-affiliate-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "13.4.6",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "openai": "4.6.0"
  }
}
```

---

## File: tailwind.config.js

```js
module.exports = {
  content: ["./pages/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./app/**/*.{js,jsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

---

## File: pages/index.js

```jsx
import { useState } from 'react'

export default function Home() {
  const [product, setProduct] = useState('')
  const [tone, setTone] = useState('natural')
  const [platform, setPlatform] = useState('tiktok')
  const [useAI, setUseAI] = useState(true)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')

  const localGenerate = () => {
    const hook = `${product} — solusi cepat buat yang pengen hasil nyata!`
    const script = `HOOK:
${hook}

SCRIPT:
1. Tunjukkan produk di tangan.
2. Sebutkan 1 keunggulan utama dalam 4-6 detik.
3. Tampilkan before/after atau penggunaan.
4. Tutup dengan CTA: "Cek link di bio, jangan sampai kehabisan!"`;
    return `${hook}

${script}`
  }

  const handleGenerate = async () => {
    setResult('')
    setLoading(true)
    try {
      let out = ''
      if (!useAI) {
        out = localGenerate()
      } else {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product, tone, platform })
        })
        if (!res.ok) throw new Error(await res.text())
        const data = await res.json()
        out = data.output
      }
      setResult(out)
    } catch (e) {
      setResult('Error: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex items-start justify-center">
      <div className="w-full max-w-3xl bg-white p-6 rounded-2xl shadow">
        <h1 className="text-2xl font-bold mb-4">UGC Affiliate Generator</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium">Nama Produk</label>
            <input value={product} onChange={e=>setProduct(e.target.value)} className="mt-1 w-full p-2 border rounded" placeholder="contoh: Serum Wajah Glow Up" />
          </div>

          <div>
            <label className="block font-medium">Platform</label>
            <select value={platform} onChange={e=>setPlatform(e.target.value)} className="mt-1 w-full p-2 border rounded">
              <option value="tiktok">TikTok</option>
              <option value="reels">Instagram Reels</option>
              <option value="shorts">YouTube Shorts</option>
              <option value="fb">Facebook</option>
            </select>
          </div>

          <div>
            <label className="block font-medium">Tone</label>
            <select value={tone} onChange={e=>setTone(e.target.value)} className="mt-1 w-full p-2 border rounded">
              <option value="natural">Natural</option>
              <option value="persuasif">Persuasif</option>
              <option value="soft selling">Soft Selling</option>
              <option value="fun">Fun</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" checked={useAI} onChange={e=>setUseAI(e.target.checked)} id="useAI" />
            <label htmlFor="useAI">Gunakan OpenAI (serverless)</label>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button onClick={handleGenerate} disabled={loading || !product} className="px-4 py-2 bg-black text-white rounded">{loading? 'Generating...':'Generate'}</button>
          <button onClick={()=>{ navigator.clipboard.writeText(result || '') }} className="px-4 py-2 border rounded">Copy Result</button>
        </div>

        {result && (
          <pre className="mt-4 p-4 bg-slate-100 rounded whitespace-pre-wrap">{result}</pre>
        )}

        <div className="mt-6 text-sm text-slate-500">
          Tip: Untuk hasil lebih variatif aktifkan OpenAI dan pastikan environment variable <code>OPENAI_API_KEY</code> sudah terpasang di Vercel/Netlify.
        </div>
      </div>
    </div>
  )
}
```

---

## File: pages/api/generate.js

```js
import OpenAI from 'openai'

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed')
  const { product = '', tone = 'natural', platform = 'tiktok' } = req.body || {}
  if (!product) return res.status(400).json({ error: 'product required' })

  try {
    const prompt = `Buatkan script UGC singkat (hook, 3-5 langkah adegan, caption pendek, 3 tagar) untuk produk: ${product}. Tone: ${tone}. Platform: ${platform}. Panjang total jangan lebih dari 220 kata.`

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 400
    })

    const output = response.choices?.[0]?.message?.content || 'Tidak ada output'
    res.status(200).json({ output })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message || 'Server error' })
  }
}
```

> **NOTE**: If your environment uses an older OpenAI SDK or `fetch` style, adapt the API call accordingly. The example assumes `openai` npm package v4+ and a `chat.completions.create` style — replace with the appropriate call if needed.

---

## README — Deployment steps (short)

1. Create a new GitHub repo and push these files.
2. Visit Vercel and import the GitHub repo.
3. In Vercel project settings -> Environment Variables, add: `OPENAI_API_KEY` with your OpenAI key.
4. Deploy. Vercel will build and provide a public URL (the link is your live app).

---

## Optional enhancements you can add later

- Add saved templates, multi-language support (id/en), export to CSV, or create a button that renders storyboard frames (images) using an image-generation API.
- Add authentication so team members can store favorites.
- Add direct affiliate link field and auto-insert CTA with proper tracking parameters.

---

If you want, saya juga bisa:
- generate sebuah repo ZIP berisi file ini (ready-to-upload),
- atau buatkan file README lengkap dan instruksi deploy yang lebih detail,
- atau tambahkan fitur: auto caption, thumbnail suggestion, dan voiceover script.

Tinggal bilang mana yang mau saya buat selanjutnya — semuanya sudah saya siapkan di dokumen ini.
