
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const destinations = [
  {
    name: 'Baku',
    position: [40.4093, 49.8671],
  },
  {
    name: 'Gabala',
    position: [40.9814, 47.8458],
  },
  {
    name: 'Sheki',
    position: [41.1919, 47.1706],
  },
]

function DestinationMap({
  properties = [],
  onDestinationClick
}) {
  return (
    <div className="destination-map">
      <MapContainer
        center={[40.7, 47.8]}
        zoom={7}
        minZoom={6}
        maxZoom={15}
        scrollWheelZoom={true}
        style={{ height: '450px', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {destinations.map((destination) => {
          const propertyCount = properties.filter(
            (property) =>
              property.city.toLowerCase() === destination.name.toLowerCase()
          ).length

          const icon = L.divIcon({
            className: 'staynest-marker-wrapper',
            html: `<div class="staynest-marker">${propertyCount}</div>`,
            iconSize: [38, 38],
            iconAnchor: [19, 38],
            popupAnchor: [0, -38],
          })

          return (
            <Marker
              key={destination.name}
              position={destination.position}
              icon={icon}
            >
              <Popup>
                <strong>{destination.name}</strong>
                <p>
                  {propertyCount} {propertyCount === 1 ? 'listing' : 'listings'}
                </p>
                <button
                  onClick={() => onDestinationClick(destination.name)}
                >
                  Explore {destination.name}
                </button>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}

export default DestinationMap
