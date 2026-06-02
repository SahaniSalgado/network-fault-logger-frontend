

import CreateFaultPage from '../pages/createFaultPage'
import HomePage from '../pages/homePage'
import LoginPage from '../pages/loginPage'
import RegisterPage from '../pages/registerPage'
import { Routes, Route } from 'react-router-dom'
import './App.css'
import AdminPage from '../pages/adminPage'


function App() {

  return (
    <>
      <div className='w-full h-screen bg-indigo-300'>

        <Routes> 

            <Route path='*' element={<HomePage />} />
            <Route path='/signin' element={<LoginPage />} />
            <Route path='/signup' element={<RegisterPage />} />
            <Route path='/createFault' element={<CreateFaultPage />} />
            <Route path='/admin/*' element={<AdminPage />} />
            
           

        </Routes>

      </div>
    </>
  )
}

export default App
