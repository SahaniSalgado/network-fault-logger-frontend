

import CreateFaultPage from '../pages/createFaultPage'
import HomePage from '../pages/homePage'
import LoginPage from '../pages/loginPage'
import RegisterPage from '../pages/registerPage'
import ForgotPasswordPage from '../pages/forgotPasswordPage'
import ResetPasswordPage from '../pages/resetPasswordPage'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './App.css'
import AdminPage from '../pages/adminPage'
import ProtectedRoute from './ProtectedRoute'

// App component defines global notification behavior and application routing.
// Public routes are open to all users, while protected routes require authentication and role checks.
function App() {

  return (
    <>
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 4000,
          style: {
            background: '#333',
            color: '#fff',
          },
          success: {
            style: {
              background: '#10b981',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#10b981',
            },
          },
          error: {
            style: {
              background: '#ef4444',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#ef4444',
            },
          },
        }}
      />
      <div className='w-full h-screen bg-indigo-300'>

        <Routes> 

            <Route path='/' element={<HomePage />} />
            <Route path='/signin' element={<LoginPage />} />
            <Route path='/signup' element={<RegisterPage />} />
            <Route path='/forget-password' element={<ForgotPasswordPage />} />
            <Route path='/reset-password/:token' element={<ResetPasswordPage />} />
            
            {/* Technician Routes */}
            <Route 
              path='/createFault' 
              element={
                <ProtectedRoute requiredRole="technician">
                  <CreateFaultPage />
                </ProtectedRoute>
              } 
            />
            
            {/* Admin Routes */}
            <Route 
              path='/admin/*' 
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminPage />
                </ProtectedRoute>
              } 
            />

        </Routes>

      </div>
    </>
  )
}

export default App
