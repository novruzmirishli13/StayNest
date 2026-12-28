import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import '../App.css'
import DestinationMap from '../components/DestinationMap'
import { demoMode, supabase } from '../lib/supabase'
import demoListings from '../data/properties'
import PriceComparison from '../components/PriceComparison'

function Home() {
  const [savedSearch] = useState(() => {
    return JSON.parse(sessionStorage.getItem('stayNestSearch') || '{}')
  })
  const [today] = useState(() => {
  const now = new Date()

  return new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10)
})
  const [properties, setProperties] = useState(
  demoMode ? demoListings : []
)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [loadingProperties, setLoadingProperties] =
  useState(!demoMode)
  const navigate = useNavigate()
  const { propertyId } = useParams()
  const selectedProperty = properties.find(
    (property) => property.id === Number(propertyId)
  )
  const [destination, setDestination] = useState('')
  const [rentalType, setRentalType] = useState(savedSearch.rentalType || 'daily')
  const [duration, setDuration] = useState(savedSearch.duration || '1')
  const [checkIn, setCheckIn] = useState(savedSearch.checkIn || '')
  const [checkOut, setCheckOut] = useState(savedSearch.checkOut || '')
  const [guests, setGuests] = useState(savedSearch.guests || '2')
  const [sortOrder, setSortOrder] = useState('default')
  const [searchMessage, setSearchMessage] = useState('')
  const [searchSubmitted, setSearchSubmitted] = useState(false)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingLoading, setBookingLoading] = useState(false)
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
  if (demoMode) return
  let mounted = true

  async function loadUserProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, phone_number, role')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error loading profile:', error.message)
      return
    }

    if (mounted) {
      setProfile(data)
    }
  }

  supabase.auth.getSession().then(({ data }) => {
    const currentUser = data.session?.user ?? null

    if (mounted) {
      setUser(currentUser)

      if (currentUser) {
        loadUserProfile(currentUser.id)
      }
    }
  })

  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      const currentUser = session?.user ?? null

      setUser(currentUser)
      setProfile(null)

      if (currentUser) {
        loadUserProfile(currentUser.id)
      }
    }
  )

  return () => {
    mounted = false
    subscription.unsubscribe()
  }
}, [])

  useEffect(() => {
  sessionStorage.setItem('stayNestSearch', JSON.stringify({
    destination,
    rentalType,
    duration,
    checkIn,
    checkOut,
    guests,
    searchSubmitted
  }))
}, [destination, rentalType, duration, checkIn, checkOut, guests, searchSubmitted])

useEffect(() => {
  if (demoMode) return
  async function loadProperties() {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('status', 'approved')
      .order('id', { ascending: true })

    if (error) {
      console.error('Error loading properties:', error.message)
    } else {
      const formattedProperties = data.map((property) => ({
        ...property,
        type: property.rental_type,
        propertyType: property.property_type,
        image: property.image_url,
        images: property.image_url ? [property.image_url] : []
      }))

      setProperties(formattedProperties)
    }

    setLoadingProperties(false)
  }

  loadProperties()
}, [])

 const filteredProperties = properties
  .filter((property) => {
    const matchesType = property.type === rentalType
    const matchesDestination = property.city
      .toLowerCase()
      .includes(destination.trim().toLowerCase())
    const matchesGuests = property.guests >= Number(guests)

    return (
      matchesType &&
      (!searchSubmitted || !destination.trim() || matchesDestination) &&
      (!searchSubmitted || matchesGuests)
    )
  })
  .sort((a, b) => {
    if (sortOrder === 'low-to-high') {
      return a.price - b.price
    }

    if (sortOrder === 'high-to-low') {
      return b.price - a.price
    }

    return 0
  })

  async function handleLogout() {
  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('Logout error:', error.message)
    return
  }

  navigate('/')
}

  function handleSearch(e) {
    e.preventDefault()

    if (!destination.trim()) {
      setSearchMessage('Please enter a destination.')
      return
    }

    if (checkIn && rentalType === 'daily' && checkOut && checkOut <= checkIn) {
      setSearchMessage('Check-out must be after check-in.')
      return
    }

    const message = rentalType === 'daily'
      ? `Searching daily stays in ${destination} for ${guests} guest(s).`
      : `Searching monthly rentals in ${destination} for ${duration} month(s).`

    setSearchSubmitted(true)
    setSearchMessage(message)

    document.getElementById('stays').scrollIntoView({
      behavior: 'smooth'
    })
  }


async function handleBookingSubmit(e) {
  e.preventDefault()

  if (!user) {
    setBookingMessage('Please sign in before submitting a booking request.')
    return
  }

  if (!profile) {
    setBookingMessage('Your profile is still loading. Please try again.')
    return
  }

  if (!selectedProperty) {
  setBookingMessage('Property not found. Please refresh the page.')
  return
  }

  const formData = new FormData(e.currentTarget)

  const bookingGuests = Number(formData.get('guests'))

  if (bookingGuests < 1 || bookingGuests > selectedProperty.guests) {
    setBookingMessage(
      `This property allows a maximum of ${selectedProperty.guests} guests.`
    )
    return
  }

  let bookingData = {
    property_id: selectedProperty.id,
    customer_id: user.id,
    guests: bookingGuests,
    status: 'pending',
    check_in: null,
    check_out: null,
    move_in: null,
    duration_months: null
  }

  if (selectedProperty.type === 'daily') {
    const checkInDate = formData.get('checkIn')
    const checkOutDate = formData.get('checkOut')

    if (checkOutDate <= checkInDate) {
      setBookingMessage('Check-out must be after check-in.')
      return
    }

    bookingData.check_in = checkInDate
    bookingData.check_out = checkOutDate
  } else {
    bookingData.move_in = formData.get('moveIn')
    bookingData.duration_months = Number(formData.get('duration'))
  }

  setBookingLoading(true)
  setBookingMessage('')

  const { error } = await supabase
    .from('bookings')
    .insert(bookingData)

  setBookingLoading(false)

  if (error) {
    console.error('Booking error:', error.message)
    setBookingMessage('Could not submit your booking request. Please try again.')
    return
  }

  setBookingMessage('Your booking request was submitted successfully!')
}


  function handleDestinationClick(city) {
  setDestination(city)
  setSearchSubmitted(true)
  setSearchMessage(`Showing available stays in ${city}.`)

  setTimeout(() => {
    document.getElementById('stays')?.scrollIntoView({
      behavior: 'smooth'
    })
  }, 100)
} 

  if (loadingProperties) {
    return (
      <div className="app">
        <p>Loading StayNest properties...</p>
      </div>
    )
  }

  if (selectedProperty) {
    return (
      <div className="app content-transition" key="property-details">
        <nav className="navbar">
  <Link to="/" className="brand">
    StayNest<span>.</span>
  </Link>

         <div className="nav-actions">
            {demoMode ? (
              <span className="demo-badge">
                Browse-only demo
              </span>
            ) : user ? (
    <div className="profile-container">
      <button
        className="profile-btn"
        onClick={() => setShowProfileMenu(!showProfileMenu)}
      >
        <span className="profile-avatar">
          {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
        </span>
        <span>{profile?.full_name || 'My account'}</span>
        <span>⌄</span>
      </button>

      {showProfileMenu && (
                  <div className="profile-dropdown">
                    <div className="profile-info">
                      <strong>{profile?.full_name || 'StayNest user'}</strong>
                      <p>{user.email}</p>
                      <small>{profile?.role || 'customer'}</small>
                    </div>

                    <hr />

                    <button onClick={() => {
                      setShowProfileMenu(false)
                      navigate('/profile')
                    }}>
                      My Profile
                    </button>

                    <button onClick={() => setShowProfileMenu(false)}>
                      Favorites
                    </button>

                    <Link
                      to="/my-bookings"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      My Bookings
                    </Link>

                    {profile?.role === 'owner' && (
                      <Link
                        to="/owner-dashboard"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        Owner Dashboard
                      </Link>
                    )}

                    <hr />

                    <button onClick={handleLogout}>
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/register" className="host-btn">Become a host</Link>
                <Link to="/login" className="login-btn">Sign in</Link>
              </>
            )}
          </div>
        </nav>

        <main className="property-detail-page">
          <button
            className="back-btn"
            onClick={() => navigate('/')}
          >
            ← Back to stays
          </button>

          <div className="property-gallery">
            <img
              className="detail-image"
              src={selectedProperty.images?.[activeImage] || selectedProperty.image}
              alt={selectedProperty.title}
            />

            {selectedProperty.images && (
              <div className="gallery-thumbnails">
                {selectedProperty.images.map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${selectedProperty.title} ${index + 1}`}
                    className={activeImage === index ? 'active-thumbnail' : ''}
                    onClick={() => setActiveImage(index)}
                  />
                ))}
              </div>
            )}
          </div>


          <div className="detail-content">
            <p className="eyebrow">{selectedProperty.propertyType}</p>

            <h1>{selectedProperty.title}</h1>

            <p className="property-location">
              📍 {selectedProperty.district}, {selectedProperty.city}, Azerbaijan
            </p>

            <div className="detail-price">
              <strong>{selectedProperty.price} AZN</strong>
              <span> / {selectedProperty.type === 'daily' ? 'night' : 'month'}</span>
            </div>

            <div className="property-features">
              <div>
                <strong>{selectedProperty.rooms}</strong>
                <span>Rooms</span>
              </div>
              <div>
                <strong>{selectedProperty.area} m²</strong>
                <span>Area</span>
              </div>
              <div>
                <strong>{selectedProperty.guests}</strong>
                <span>Guests</span>
              </div>
              <div>
                <strong>{selectedProperty.propertyType}</strong>
                <span>Property type</span>
              </div>
            </div>

            <div className="detail-description">
              <h3>About this property</h3>
              <p>
                Enjoy a comfortable stay in this {selectedProperty.propertyType.toLowerCase()}
                located in {selectedProperty.district}, {selectedProperty.city}.
                With {selectedProperty.rooms} rooms and {selectedProperty.area} m²
                of space, this property can accommodate up to {selectedProperty.guests} guests.
                Contact the owner to learn more and arrange your stay.
              </p>
            </div>

            <div className="amenities-section">
              <h3>What this property offers</h3>

              <div className="amenities-list">
                {selectedProperty.amenities?.map((amenity, index) => (
                  <span key={index}>✓ {amenity}</span>
                ))}
              </div>
            </div>

            {demoMode ? (
              <p className="demo-note">
                Sample listing. Booking is disabled in demo mode.
              </p>
            ) : !user ? (
              <Link className="demo-note" to="/login">
                Sign in to book
              </Link>
            ) : (
              <button
                className="search-btn"
                onClick={() => {
                  setShowBookingForm(!showBookingForm)
                  setBookingMessage('')
                }}
              >
                {showBookingForm ? 'Close form' : 'Request to book'}
              </button>
            )}

            {user && showBookingForm && (
              <form
                className="booking-form"
                onSubmit={handleBookingSubmit}
              >
                <h3>Request this property</h3>

                <p>
                  Booking as: {profile?.full_name || 'Loading profile...'}
                </p>

                <p>
                  Phone: {profile?.phone_number || 'Not provided'}
                </p>

                {selectedProperty.type === 'daily' ? (
                  <>
                    <label>Check-in</label>
                    <input
                      type="date"
                      name="checkIn"
                      min={today}
                      required
                    />

                    <label>Check-out</label>
                    <input
                      type="date"
                      name="checkOut"
                      min={today}
                      required
                    />
                  </>
                ) : (
                  <>
                    <label>Move-in date</label>
                    <input
                      type="date"
                      name="moveIn"
                      min={today}
                      required
                    />

                    <label>Rental duration</label>
                    <select name="duration" required defaultValue="1">
                      <option value="1">1 month</option>
                      <option value="3">3 months</option>
                      <option value="6">6 months</option>
                      <option value="12">12 months</option>
                    </select>
                  </>
                )}

                <label>Number of guests</label>
                <input
                  type="number"
                  name="guests"
                  min="1"
                  max={selectedProperty.guests}
                  defaultValue="1"
                  required
                />

                <button
                  type="submit"
                  className="search-btn"
                  disabled={bookingLoading}
                >
                  {bookingLoading ? 'Submitting...' : 'Submit request'}
                </button>

                {bookingMessage && <p>{bookingMessage}</p>}
              </form>

            )}
          </div>

        </main>

        <footer>
          <Link to="/" className="brand">
            StayNest<span>.</span>
          </Link>
          <p>Discover your next home away from home.</p>
          <p>© 2026 StayNest. All rights reserved.</p>
        </footer>
      </div>
    )
  }

  return (
    <div className="app content-transition" key="home-page">
      <nav className="navbar">
        <Link to="/" className="brand">StayNest<span>.</span></Link>

        <div className="nav-links">
          <a href="#stays">Explore stays</a>
          <a href="#destinations">Destinations</a>
        </div>

       <div className="nav-actions">
          {demoMode ? (
            <span className="demo-badge">
              Browse-only demo
            </span>
          ) : user ? (
    <div className="profile-container">
      <button
        className="profile-btn"
        onClick={() => setShowProfileMenu(!showProfileMenu)}
      >
        <span className="profile-avatar">
          {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
        </span>
        <span>{profile?.full_name || 'My account'}</span>
        <span>⌄</span>
      </button>

      {showProfileMenu && (
                <div className="profile-dropdown">
                  <div className="profile-info">
                    <strong>{profile?.full_name || 'StayNest user'}</strong>
                    <p>{user.email}</p>
                    <small>{profile?.role || 'customer'}</small>
                  </div>

                  <hr />

                  <button onClick={() => {
                    setShowProfileMenu(false)
                    navigate('/profile')
                  }}>
                    My Profile
                  </button>

                  <button onClick={() => setShowProfileMenu(false)}>
                    Favorites
                  </button>

                  <Link
                    to="/my-bookings"
                    onClick={() => setShowProfileMenu(false)}
                  >
                    My Bookings
                  </Link>

                  {profile?.role === 'owner' && (
                    <Link
                      to="/owner-dashboard"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      Owner Dashboard
                    </Link>
                  )}

                  <hr />

                  <button onClick={handleLogout}>
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/register" className="host-btn">Become a host</Link>
              <Link to="/login" className="login-btn">Sign in</Link>
            </>
          )}
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <p className="eyebrow">YOUR NEXT STAY STARTS HERE</p>
            <h1>Find a place<br />to <span>feel at home.</span></h1>
            <p className="hero-description">
              Discover beautiful places to stay across Azerbaijan.
              Your next unforgettable trip is just around the corner.
            </p>
            <a href="#stays" className="explore-btn">Explore stays →</a>
          </div>
        </section>

        <section className="search-section">
          <form className="search-box" onSubmit={handleSearch}>
            <div className="search-field rental-type-field">
              <label>RENTAL TYPE</label>
              <select
                value={rentalType}
                onChange={(e) => setRentalType(e.target.value)}
              >
                <option value="daily">Daily stays</option>
                <option value="monthly">Monthly rentals</option>
              </select>
            </div>

            <div className="search-field">
              <label>DESTINATION</label>
              <input
                type="text"
                placeholder="Where are you going?"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>

            <div className="search-field">
              <label>{rentalType === 'daily' ? 'CHECK IN' : 'MOVE IN'}</label>
              <input
                type="date"
                value={checkIn}
                min={today}
                onChange={(e) => {
                  setCheckIn(e.target.value)
                  if (checkOut && checkOut <= e.target.value) {
                    setCheckOut(``)
                  }
                }}
              />
            </div>

            {rentalType === 'daily' ? (
              <div className="search-field">
                <label>CHECK OUT</label>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || today}
                  onChange={(e) => setCheckOut(e.target.value)}
                />
              </div>
            ) : (
              <div className="search-field">
                <label>DURATION</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                >
                  <option value="1">1 month</option>
                  <option value="3">3 months</option>
                  <option value="6">6 months</option>
                  <option value="12">12 months</option>
                </select>
              </div>
            )}

            <div className="search-field">
              <label>GUESTS</label>
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              >
                <option value="1">1 guest</option>
                <option value="2">2 guests</option>
                <option value="3">3 guests</option>
                <option value="4">4 guests</option>
                <option value="5">5+ guests</option>
              </select>
            </div>

            <button type="submit" className="search-btn">Search</button>
          </form>

          {searchMessage && (
            <p className="search-message">{searchMessage}</p>
          )}
        </section>

        <section className="destinations" id="destinations">
          <div className="section-heading">
            <div>
              <p className="eyebrow">EXPLORE AZERBAIJAN</p>
              <h2>Popular destinations</h2>
            </div>
            <p>Discover places worth visiting.</p>
          </div>

          <div className="destination-grid">
            <div className="destination-card baku" onClick={() => handleDestinationClick('Baku')}>
              <div>
                <h3>Baku</h3>
                <p>City life & culture</p>
              </div>
            </div>

            <div className="destination-card gabala" onClick={() => handleDestinationClick('Gabala')}>
              <div>
                <h3>Gabala</h3>
                <p>Nature & mountains</p>
              </div>
            </div>

            <div className="destination-card sheki" onClick={() => handleDestinationClick('Sheki')}>
              <div>
                <h3>Sheki</h3>
                <p>History & tradition</p>
              </div>
            </div>
          </div>
        </section>

        <PriceComparison
          properties={properties}
          demo={demoMode}
        />
        <section className="map-section">
          <h2>Explore Azerbaijan</h2>
          <p>Discover destinations and find your perfect stay.</p>
          <DestinationMap
            properties={properties}
            onDestinationClick={handleDestinationClick}
          />
        </section>

        <section className="stays-section" id="stays">
          <p className="eyebrow">HANDPICKED FOR YOU</p>
          <h2>
            {searchSubmitted && destination.trim()
              ? `Stays in ${destination}`
              : 'Find your perfect stay'}
          </h2>

          <div className="sort-container">
            <label>Sort by price:</label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="default">Recommended</option>
              <option value="low-to-high">Lowest price</option>
              <option value="high-to-low">Highest price</option>
            </select>
          </div>

          {searchSubmitted && (
            <p className="results-count">
              {filteredProperties.length} properties found
            </p>
          )}

          <div className="property-grid">
            {filteredProperties.map((property) => (
              <div
                className="property-card"
                key={property.id}
                onClick={() => navigate(`/property/${property.id}`)}
                style={{ cursor: 'pointer' }}
              >
                <img src={property.image} alt={property.title} />

                <div className="property-info">
                  <p className="property-type">{property.propertyType}</p>
                  <h3>{property.title}</h3>
                  <p className="property-location">
                    {property.district}, {property.city}
                  </p>
                  <p className="property-details">
                    {property.rooms} rooms · {property.area} m² ·
                    Up to {property.guests} guests
                  </p>
                  <div className="property-price">
                    <strong>{property.price} AZN</strong>
                    <span>
                      {' / '}
                      {property.type === 'daily' ? 'night' : 'month'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredProperties.length === 0 && (
            <p className="no-properties">
              No properties found. Try another destination or guest count.
            </p>
          )}
        </section>
      </main>

      <footer>
        <Link to="/" className="brand">StayNest<span>.</span></Link>
        <p>Discover your next home away from home.</p>
        <p>© 2026 StayNest. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default Home