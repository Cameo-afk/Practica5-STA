import { useState } from 'react'
import './App.css'

function App() {
  const [inputText, setInputText] = useState('')
  const [status, setStatus] = useState('')

  const handleSubmit = async () => {
    setStatus('Sending...')
    try {
      console.log('Sending request to backend...');
      const response = await fetch('http://127.0.0.1:5001/demo-practica5/us-central1/saveData', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: inputText }),
      })
      
      console.log('Response status:', response.status);
      if (response.ok) {
        const data = await response.json()
        setStatus(`Success: ${JSON.stringify(data)}`)
        setInputText('')
      } else {
        setStatus('Error sending data')
      }
    } catch (error) {
      console.error(error)
      setStatus('Error: ' + error.message)
    }
  }

  return (
    <div className="App">
      <h1>Demo PaaS + Serverless</h1>
      <div className="card">
        <input 
          type="text" 
          value={inputText} 
          onChange={(e) => setInputText(e.target.value)} 
          placeholder="Enter text to save"
          style={{ padding: '10px', marginRight: '10px' }}
        />
        <button onClick={handleSubmit}>
          Save to Serverless
        </button>
      </div>
      {status && <p style={{ marginTop: '20px' }}>{status}</p>}
    </div>
  )
}

export default App
