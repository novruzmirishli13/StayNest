import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom'

import { useEffect } from 'react'
import { demoMode } from './lib/supabase'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import MyBookings from './pages/MyBookings'
import OwnerDashboard from './pages/OwnerDashboard'

function AnimatedRoutes() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'instant'
    })
  }, [location.pathname])

  return (
    <div
      key={location.pathname}
      className="page-transition"
    >
      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/property/:propertyId"
          element={<Home />}
        />

        {!demoMode && (
          <>
            <Route path="/login" element={<Login />} />

            <Route
              path="/register"
              element={<Register />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/my-bookings"
              element={<MyBookings />}
            />

            <Route
              path="/owner-dashboard"
              element={<OwnerDashboard />}
            />
          </>
        )}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  )
}

export default App