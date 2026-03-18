import React, { createContext, useState, useEffect, useContext } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import PatientDashboard from './pages/patient/PatientDashboard'
import ProfileSetup from './pages/patient/ProfileSetup'
import SubmitScan from './pages/patient/SubmitScan'
import ScanResult from './pages/patient/ScanResult'
import MyAppointments from './pages/patient/MyAppointments'
import DoctorDashboard from './pages/doctor/DoctorDashboard'
import PatientConsult from './pages/doctor/PatientConsult'
import AdminDashboard from './pages/admin/AdminDashboard'
import ReviewQueue from './pages/radiologist/ReviewQueue'
import { getMeApi } from './api'

export const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export default function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('covid_xray_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      getMeApi().then(data => {
        setUser(data)
        setLoading(false)
      }).catch(() => {
        localStorage.removeItem('covid_xray_token')
        setToken(null)
        setUser(null)
        setLoading(false)
      })
    } else {
      setLoading(false)
    }
  }, [token])

  const login = (newToken, userData) => {
    localStorage.setItem('covid_xray_token', newToken)
    setToken(newToken)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('covid_xray_token')
    setToken(null)
    setUser(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warm-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-forest-500"></div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to={`/${user.role === 'patient' ? 'patient' : user.role === 'doctor' ? 'doctor' : user.role === 'admin' ? 'admin' : 'radiologist'}/dashboard`} />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
        <Route path="/patient/dashboard" element={<ProtectedRoute role="patient"><PatientDashboard /></ProtectedRoute>} />
        <Route path="/patient/profile" element={<ProtectedRoute role="patient"><ProfileSetup /></ProtectedRoute>} />
        <Route path="/patient/submit-scan" element={<ProtectedRoute role="patient"><SubmitScan /></ProtectedRoute>} />
        <Route path="/patient/scan/:scanId" element={<ProtectedRoute role="patient"><ScanResult /></ProtectedRoute>} />
        <Route path="/patient/appointments" element={<ProtectedRoute role="patient"><MyAppointments /></ProtectedRoute>} />
        <Route path="/doctor/dashboard" element={<ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>} />
        <Route path="/doctor/appointment/:appointmentId" element={<ProtectedRoute role="doctor"><PatientConsult /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/radiologist/dashboard" element={<ProtectedRoute role="radiologist"><ReviewQueue /></ProtectedRoute>} />
        <Route path="/radiologist/queue" element={<ProtectedRoute role="radiologist"><ReviewQueue /></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </AuthContext.Provider>
  )
}
