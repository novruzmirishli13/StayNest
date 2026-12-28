
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function Register() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleRegister(e) {
    e.preventDefault()

    setLoading(true)
    setMessage('')
    setError('')

    const form = e.currentTarget
    const formData = new FormData(form)

    const fullName = formData.get('fullName').trim()
    const email = formData.get('email').trim()
    const phoneNumber = formData.get('phoneNumber').trim()
    const password = formData.get('password')

    // Check whether the phone number already exists
    const { data: phoneExists, error: phoneError } = await supabase
      .rpc('phone_number_exists', {
        p_phone_number: phoneNumber
      })

    if (phoneError) {
      setError('Could not check the phone number. Please try again.')
      console.error(phoneError.message)
      setLoading(false)
      return
    }

    if (phoneExists) {
      setError('This phone number already exists. Please use another number.')
      setLoading(false)
      return
    }

    // Create the account
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone_number: phoneNumber
        }
      }
    })

    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    // Supabase can return an empty identities array
    // when the email is already registered.
    if (data.user?.identities?.length === 0) {
      setError('This email already exists. Please log in.')
      return
    }

    if (data.session) {
      navigate('/')
    } else {
      setMessage('Account created! Please check your email to confirm your account.')
      form.reset()
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="brand">
          StayNest<span>.</span>
        </Link>

        <h1>Create an account</h1>
        <p>Join StayNest and find your next stay.</p>

        <form onSubmit={handleRegister}>
          <label>Full name</label>
          <input
            type="text"
            name="fullName"
            placeholder="Enter your full name"
            required
          />

          <label>Email address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            required
          />

          <label>Phone number</label>
          <input
            type="tel"
            name="phoneNumber"
            placeholder="+994 XX XXX XX XX"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Create a password"
            minLength="6"
            required
          />

          <button
            type="submit"
            className="search-btn"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        {error && <p className="error-message">{error}</p>}
        {message && <p>{message}</p>}

        <p>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>

        <Link to="/">← Back to home</Link>
      </div>
    </div>
  )
}

export default Register
