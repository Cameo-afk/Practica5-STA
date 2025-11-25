import { useEffect, useState } from 'react'
import './App.css'

import { initializeApp } from 'firebase/app'
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  increment,
  arrayUnion
} from 'firebase/firestore'

// Vite env vars
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

let db = null
try {
  const app = initializeApp(firebaseConfig)
  db = getFirestore(app)
} catch (e) {
  console.warn('Firebase not initialized (missing VITE_FIREBASE_... env vars)')
}

function normalizeDocData(d) {
  const data = d.data()
  if (data.text) return { text: data.text, createdAt: data.createdAt || null, votes: data.votes || 0, comments: data.comments || [] }
  for (const k of Object.keys(data)) {
    if (['createdAt', 'votes', 'comments'].includes(k)) continue
    if (typeof data[k] === 'string') return { text: data[k], createdAt: data.createdAt || null, votes: data.votes || 0, comments: data.comments || [] }
  }
  return { text: JSON.stringify(data), createdAt: data.createdAt || null, votes: data.votes || 0, comments: data.comments || [] }
}

export default function App() {
  const [inputText, setInputText] = useState('')
  const [status, setStatus] = useState('')
  const [posts, setPosts] = useState([])
  const [sortBy, setSortBy] = useState('new')

  useEffect(() => {
    if (!db) return
    const q = query(collection(db, 'demo_inputs'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      const arr = snap.docs.map((d) => ({ id: d.id, ...normalizeDocData(d) }))
      setPosts(arr)
    })
    return () => unsub()
  }, [])

  const postNew = async () => {
    if (!db) {
      setStatus('Firebase not configured. Set VITE_FIREBASE_* env vars.')
      return
    }
    if (!inputText.trim()) return
    setStatus('Saving...')
    try {
      await addDoc(collection(db, 'demo_inputs'), { text: inputText.trim(), createdAt: serverTimestamp(), votes: 0, comments: [] })
      setInputText('')
      setStatus('Saved')
    } catch (err) {
      console.error(err)
      setStatus('Error: ' + err.message)
    }
  }

  const vote = async (id, delta) => {
    if (!db) return
    try {
      const ref = doc(db, 'demo_inputs', id)
      await updateDoc(ref, { votes: increment(delta) })
    } catch (err) {
      console.error(err)
    }
  }

  const addComment = async (id, text, setLocal) => {
    if (!db) return
    if (!text.trim()) return
    try {
      const ref = doc(db, 'demo_inputs', id)
      await updateDoc(ref, { comments: arrayUnion({ text: text.trim(), createdAt: serverTimestamp() }) })
      setLocal('')
    } catch (err) {
      console.error(err)
    }
  }

  const displayed = [...posts]
  if (sortBy === 'top') displayed.sort((a, b) => (b.votes || 0) - (a.votes || 0))

  return (
    <div className="App" style={{ padding: 20 }}>
      <h1>Mini-foro (Free - Firestore)</h1>

      <div style={{ marginBottom: 12 }}>
        <input value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Escribe un post" style={{ padding: 8, width: '60%' }} />
        <button onClick={postNew} style={{ marginLeft: 8, padding: '8px 12px' }}>Publicar</button>
        <span style={{ marginLeft: 20 }}>
          Ordenar:
          <button onClick={() => setSortBy('new')} style={{ marginLeft: 8 }}>Nuevo</button>
          <button onClick={() => setSortBy('top')} style={{ marginLeft: 8 }}>Más votado</button>
        </span>
      </div>

      {status && <div style={{ marginBottom: 12 }}>{status}</div>}

      <div>
        {displayed.map((p) => (
          <Post key={p.id} p={p} onVote={vote} onAddComment={addComment} />
        ))}
      </div>
    </div>
  )
}

function Post({ p, onVote, onAddComment }) {
  const [commentText, setCommentText] = useState('')
  return (
    <div style={{ border: '1px solid #ddd', padding: 12, marginBottom: 8 }}>
      <div style={{ fontSize: 16, marginBottom: 8 }}>{p.text}</div>
      <div style={{ color: '#666', fontSize: 12, marginBottom: 8 }}>Votos: {p.votes || 0}</div>
      <div>
        <button onClick={() => onVote(p.id, 1)}>👍</button>
        <button onClick={() => onVote(p.id, -1)} style={{ marginLeft: 8 }}>👎</button>
      </div>
      <div style={{ marginTop: 8 }}>
        <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Añadir comentario" style={{ padding: 6, width: '70%' }} />
        <button onClick={() => onAddComment(p.id, commentText, setCommentText)} style={{ marginLeft: 8 }}>Comentar</button>
      </div>
      <div style={{ marginTop: 8 }}>
        {(p.comments || []).map((c, i) => (
          <div key={i} style={{ fontSize: 13, padding: '4px 0', borderTop: '1px solid #f1f1f1' }}>{c.text}</div>
        ))}
      </div>
    </div>
  )
}
