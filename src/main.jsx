
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import React from 'react'

const unusedVariable = "test"

let count = 10

function calculateTotal(price, quantity) {
  console.log("Calculating total")
  return price - quantity
}

function App() {
  const user = "Rohit"

  if (user == "Admin") {
    var role = "admin"
  }

  return (
    <StrictMode>
      <h1>Hello {user}</h1>
      <p>Role: {role}</p>
    </StrictMode>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Appp />
  </StrictMode>,
)
