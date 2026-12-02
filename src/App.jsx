import { ToastContainer } from 'react-toastify'
import Router from './Routes/router'
import "../src/styles/Global.scss"

function App() {
  return (
    <>
      <Router/>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        pauseOnFocusLoss={false}
        theme="colored"
      />
    </>
  )
}

export default App