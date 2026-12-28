import { test } from 'node:test'
import assert from 'node:assert/strict'

import { cityMedians } from '../src/lib/prices.js'
import listings from '../src/data/properties.js'

test('Calculate daily rental prices', () => {
  const result = cityMedians(listings, 'daily')

  assert.deepEqual(result, [
    { city: 'Baku', count: 1, median: 85 },
    { city: 'Sheki', count: 1, median: 130 },
    { city: 'Gabala', count: 1, median: 220 }
  ])
})

test('Calculate monthly rental median', () => {
  const result = cityMedians(listings, 'monthly')

  assert.deepEqual(result, [
    { city: 'Gabala', count: 1, median: 750 },
    { city: 'Baku', count: 2, median: 1150 }
  ])
})

test('Handle outliers and invalid prices', () => {
  const rows = [10000, 95, 80, null, -2, 0].map(
    price => ({
      city: 'Baku',
      type: 'daily',
      price
    })
  )

  const result = cityMedians(rows, 'daily')

  assert.equal(result[0].median, 95)
  assert.equal(result[0].count, 3)
})

test('Handle empty datasets', () => {
  assert.deepEqual(cityMedians([], 'daily'), [])
})