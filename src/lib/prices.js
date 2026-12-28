export function cityMedians(listings, period) {
  const groups = new Map()

  for (const listing of listings) {
    if (listing.type !== period) continue

    const city = listing.city?.trim()
    const price = Number(listing.price)

    if (!city || !Number.isFinite(price) || price <= 0) {
      continue
    }

    if (!groups.has(city)) {
      groups.set(city, [])
    }

    groups.get(city).push(price)
  }

  return Array.from(groups, ([city, values]) => {
    values.sort((a, b) => a - b)

    const n = values.length
    const middle = Math.floor(n / 2)

    const median = n % 2
      ? values[middle]
      : (values[middle - 1] + values[middle]) / 2

    return {
      city,
      count: n,
      median
    }
  }).sort((a, b) =>
    a.median - b.median || a.city.localeCompare(b.city)
  )
}