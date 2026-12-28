
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import '../App.css'

function MyBookings() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadBookings() {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        navigate('/login')
        return
      }

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          properties (
            title,
            city,
            price,
            rental_type,
            image_url
          )
        `)
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Bookings error:', error.message)
      } else {
        setBookings(data || [])
      }

      setLoading(false)
    }

    loadBookings()
  }, [navigate])

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-container">
        <Link to="/" className="back-link">← Back to Home</Link>

        <h1>My Bookings</h1>
        <p>View and manage your accommodation requests.</p>

        {loading ? (
          <p>Loading your bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="empty-bookings">
            <h3>No bookings yet</h3>
            <p>Your booking requests will appear here.</p>
            <Link to="/" className="primary-button">
              Explore properties
            </Link>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map((booking) => (
              <div className="booking-card" key={booking.id}>
                {booking.properties?.image_url && (
                  <img
                    src={booking.properties.image_url}
                    alt={booking.properties.title}
                  />
                )}

                <div className="booking-info">
                  <h3>{booking.properties?.title}</h3>
                  <p>{booking.properties?.city}</p>

                  {booking.properties?.rental_type === 'daily' ? (
                    <p>
                      Check-in: {booking.check_in} <br />
                      Check-out: {booking.check_out}
                    </p>
                  ) : (
                    <p>
                      Move-in: {booking.move_in} <br />
                      Duration: {booking.duration_months} months
                    </p>
                  )}

                  <p>Guests: {booking.guests}</p>
                  <p>
                    Price: {booking.properties?.price} AZN /
                    {booking.properties?.rental_type === 'daily'
                      ? ' night'
                      : ' month'}
                  </p>

                  <p>Status: <strong>{booking.status}</strong></p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyBookings
