
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import '../App.css'

function OwnerDashboard() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [activeFilter, setActiveFilter] = useState('all')

  useEffect(() => {
    async function loadBookings() {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        navigate('/login')
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profile || profile.role !== 'owner') {
        navigate('/')
        return
      }

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          property_id,
          check_in,
          check_out,
          move_in,
          duration_months,
          guests,
          status,
          created_at,
          properties (
            title,
            city,
            price,
            rental_type
          )
        `)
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

  async function updateBookingStatus(bookingId, newStatus) {
    setUpdatingId(bookingId)

    const { data, error } = await supabase
      .from('bookings')
      .update({ status: newStatus })
      .eq('id', bookingId)
      .select('id, status')
      .maybeSingle()

    if (error || !data) {
      alert('Could not update booking. Please try again.')
    } else {
      setBookings(previous =>
        previous.map(booking =>
          booking.id === bookingId
            ? { ...booking, status: newStatus }
            : booking
        )
      )
    }

    setUpdatingId(null)
  }

  function formatDate(date) {
    if (!date) return 'Not specified'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const pendingCount = bookings.filter(
    booking => booking.status === 'pending'
  ).length

  const confirmedCount = bookings.filter(
    booking => booking.status === 'confirmed'
  ).length

  const filteredBookings = activeFilter === 'all'
    ? bookings
    : bookings.filter(booking => booking.status === activeFilter)

  return (
    <div className="owner-dashboard-page">
      <div className="owner-dashboard-container">

        <div className="owner-dashboard-topbar">
          <Link to="/" className="owner-brand">
            Stay<span>Nest</span>
          </Link>
          <button
            className="owner-back-link"
            onClick={() => navigate('/')}
          >
            ← Back to Home
          </button>
        </div>

        <div className="owner-dashboard-heading">
          <div>
            <span className="owner-eyebrow">OWNER PANEL</span>
            <h1>Owner Dashboard</h1>
            <p>Manage your properties and booking requests.</p>
          </div>
          <div className="owner-dashboard-icon">⌂</div>
        </div>

        <div className="owner-dashboard-summary">
          <div className="owner-stat-card">
            <div className="owner-stat-icon">▤</div>
            <div>
              <p>Total bookings</p>
              <h2>{bookings.length}</h2>
              <span>All booking requests</span>
            </div>
          </div>

          <div className="owner-stat-card pending-stat">
            <div className="owner-stat-icon">◷</div>
            <div>
              <p>Pending requests</p>
              <h2>{pendingCount}</h2>
              <span>Waiting for your response</span>
            </div>
          </div>

          <div className="owner-stat-card confirmed-stat">
            <div className="owner-stat-icon">✓</div>
            <div>
              <p>Confirmed bookings</p>
              <h2>{confirmedCount}</h2>
              <span>Accepted reservations</span>
            </div>
          </div>
        </div>

        <div className="owner-bookings-section">
          <div className="owner-bookings-heading">
            <div>
              <h2>Booking requests</h2>
              <p>Review and manage reservations for your properties.</p>
            </div>
            <span className="owner-booking-count">
              {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
            </span>
          </div>

          <div className="owner-booking-filters">
            {['all', 'pending', 'confirmed', 'rejected'].map(filter => (
              <button
                key={filter}
                className={activeFilter === filter ? 'active' : ''}
                onClick={() => setActiveFilter(filter)}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="owner-empty-state">
              <p>Loading booking requests...</p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="owner-empty-state">
              <div className="owner-empty-icon">⌂</div>
              <h3>
                {bookings.length === 0
                  ? 'No booking requests yet'
                  : 'No bookings in this category'}
              </h3>
              <p>
                {bookings.length === 0
                  ? 'When customers request your properties, their bookings will appear here.'
                  : 'Try selecting another booking status.'}
              </p>
            </div>
          ) : (
            <div className="owner-bookings-list">
              {filteredBookings.map(booking => (
                <div className="owner-booking-card" key={booking.id}>
                  <div className="owner-booking-card-top">
                    <div>
                      <span className="owner-property-label">PROPERTY</span>
                      <h3>{booking.properties?.title || 'Property'}</h3>
                      <p className="owner-property-location">
                        <span>⌖</span> {booking.properties?.city || 'Location unavailable'}
                      </p>
                    </div>

                    <span className={`owner-status status-${booking.status}`}>
                      {booking.status}
                    </span>
                  </div>

                  <div className="owner-booking-details">
                    {booking.properties?.rental_type === 'daily' ? (
                      <>
                        <div>
                          <span>CHECK-IN</span>
                          <strong>{formatDate(booking.check_in)}</strong>
                        </div>
                        <div>
                          <span>CHECK-OUT</span>
                          <strong>{formatDate(booking.check_out)}</strong>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <span>MOVE-IN</span>
                          <strong>{formatDate(booking.move_in)}</strong>
                        </div>
                        <div>
                          <span>DURATION</span>
                          <strong>{booking.duration_months} months</strong>
                        </div>
                      </>
                    )}

                    <div>
                      <span>GUESTS</span>
                      <strong>{booking.guests}</strong>
                    </div>
                    <div>
                      <span>PRICE</span>
                      <strong>
                        {booking.properties?.price} AZN /
                        {booking.properties?.rental_type === 'daily'
                          ? ' night'
                          : ' month'}
                      </strong>
                    </div>
                  </div>

                  <div className="owner-booking-card-bottom">
                    <span>
                      Requested {formatDate(booking.created_at?.slice(0, 10))}
                    </span>

                    {booking.status === 'pending' ? (
                      <div className="owner-booking-actions">
                        <button
                          className="owner-accept-btn"
                          onClick={() =>
                            updateBookingStatus(booking.id, 'confirmed')
                          }
                          disabled={updatingId === booking.id}
                        >
                          {updatingId === booking.id ? 'Updating...' : '✓ Accept'}
                        </button>

                        <button
                          className="owner-reject-btn"
                          onClick={() =>
                            updateBookingStatus(booking.id, 'rejected')
                          }
                          disabled={updatingId === booking.id}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="owner-completed-label">
                        {booking.status === 'confirmed'
                          ? 'Booking accepted'
                          : 'Request rejected'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OwnerDashboard
