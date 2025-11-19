import { useState } from 'react'
import './App.css'
import StudentInputForm from './StudentInputForm.jsx'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <StudentInputForm />
    </>
  )
}

export default App