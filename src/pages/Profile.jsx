
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import '../App.css'

function Profile() {
  const [user, setUser] = useState(null)
  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    async function loadProfile() {
      const { data: { user }, error: authError } = await supabase.auth.getUser()

      if (authError || !user) {
        navigate('/login')
        return
      }

      setUser(user)

      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, phone_number')
        .eq('id', user.id)
        .maybeSingle()

      if (error) {
        setMessage('Could not load your profile.')
        console.error('Profile loading error:', error.message)
      } else if (data) {
        setFullName(data.full_name || '')
        setPhoneNumber(data.phone_number || '')
      } else {
        setMessage('Profile record not found.')
      }

      setLoading(false)
    }

    loadProfile()
  }, [navigate])

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim()
      })
      .eq('id', user.id)

    if (error) {
      setMessage('Could not update your profile. Please try again.')
      console.error(error.message)
    } else {
      setMessage('Your profile has been updated successfully.')
    }

    setSaving(false)
  }

  if (loading) {
    return <div className="app"><p>Loading your profile...</p></div>
  }

  return (
    <div className="app">
      <nav className="navbar">
        <Link to="/" className="brand">
          StayNest<span>.</span>
        </Link>

        <button className="login-btn" onClick={() => navigate('/')}>
          Back to home
        </button>
      </nav>

      <main className="profile-page">
        <div className="profile-card">
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>My Profile</h1>
          <p className="profile-email">{user?.email}</p>

          <form onSubmit={handleSave}>
            <label htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              required
            />

            <label htmlFor="phoneNumber">Phone number</label>
            <input
              id="phoneNumber"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+994 XX XXX XX XX"
            />

            <button
              type="submit"
              className="search-btn"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>

            {message && <p className="profile-message">{message}</p>}
          </form>
        </div>
      </main>
    </div>
  )
}

export default Profile
