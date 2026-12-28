import { useState } from 'react'
import { cityMedians } from '../lib/prices'
import './PriceComparison.css'

function PriceComparison({ properties = [], demo = false }) {
  const [period, setPeriod] = useState('daily')

  const cities = cityMedians(properties, period)

  const highest = cities.at(-1)?.median || 1

  return (
    <section className="price-comparison">

      <p className="eyebrow">
        {demo ? 'SAMPLE DATA' : 'RENTAL ANALYTICS'}
      </p>

      <h2>Compare rents by city</h2>

      <p className="price-intro">
        Median asking prices across listed properties.
      </p>

      <div className="period-options">
        <button
          aria-pressed={period === 'daily'}
          onClick={() => setPeriod('daily')}
        >
          Nightly
        </button>

        <button
          aria-pressed={period === 'monthly'}
          onClick={() => setPeriod('monthly')}
        >
          Monthly
        </button>
      </div>

      {cities.length === 0 && (
        <p>No pricing data available.</p>
      )}

      {cities.map(({ city, median, count }) => (
        <div className="price-row" key={city}>

          <div>
            <strong>{city}</strong>

            <small>
              {count} {count === 1 ? 'listing' : 'listings'}
            </small>
          </div>

          <div className="price-track">
            <div
              style={{
                width: `${(median / highest) * 100}%`
              }}
            />
          </div>

          <strong>
            {median.toLocaleString('en-US')} AZN
          </strong>

        </div>
      ))}

      <p className="price-footnote">
        {demo
          ? 'Sample listings are provided for demonstration.'
          : 'Prices reflect listed rates and may differ from final bookings.'}
      </p>

    </section>
  )
}

export default PriceComparison