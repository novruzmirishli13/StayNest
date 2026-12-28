# StayNest

StayNest is a rental search and booking prototype for Azerbaijan. I built it to let renters compare nightly stays and monthly rentals in Baku, Gabala and Sheki. They can explore the map, filter by guest count and compare prices in Azerbaijani manat (AZN).

The app uses React, JavaScript, Vite, React Router and Leaflet. Supabase provides authentication and access to PostgreSQL.

[Run the demo](#run-the-demo) · [How pricing works](#how-pricing-works) · [Spring Boot and AI roadmap](docs/roadmap.md)

![StayNest sample nightly price comparison for Baku, Sheki and Gabala](docs/city-prices.png)

## Run the demo

Use Node.js 22.12+ or 24 and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. With no Supabase configuration, the app starts in a read-only demo with six sample listings. Photos, fonts and map tiles load from external services and need internet access.

If you already have Supabase settings, use `VITE_STAYNEST_DEMO=true npm run dev` on macOS or Linux to preview the sample listings without editing your local configuration.

1. Switch to **Monthly rentals** and search for **Baku** with two guests.
2. Sort by lowest price. Compare the apartment at 900 AZN with the house at 1,400 AZN.
3. Open a listing and return to the results. The search and sort settings persist in this browser tab.
4. Switch the price chart to **Monthly**. The two Baku listings have a median of 1,150 AZN.

## What works today

| Feature | Demo | With a compatible Supabase project |
| --- | --- | --- |
| Listings and property details | Six samples | Approved listings |
| Search and map | Filter by city, rental period and guest count | Same filters on loaded listings |
| City price chart | Sample medians | Medians from loaded listings |
| Accounts | Disabled | Email sign-up, login and profile editing |
| Booking requests | Disabled | Daily or monthly request forms and customer history |
| Owner dashboard | Disabled | Filter requests, confirm or reject pending bookings |

Search does not check calendar availability. A submitted request remains pending until the owner responds. No payments are processed.

## How pricing works

The [calculation](src/lib/prices.js) groups listings by city and rental period, skips missing or nonpositive prices and takes the median for each group. The chart shows the sample count alongside each amount. It uses the loaded catalog before search filters. Monthly rent and nightly rates are always calculated separately.

This is descriptive analysis. The six examples are too few to infer market values or train a reliable model. For the first prediction experiment, I plan to compare a model with district medians calculated from a separate training dataset.

## Connect Supabase

This repository includes the frontend. The original database, schema migrations and access policies are external. A blank Supabase project alone will not enable the connected features.

For an existing compatible development project, copy `.env.example` to `.env.local`, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`, then restart Vite. Both values are required for connected mode. Only use a browser publishable key. Keep privileged credentials out of client code.

The client expects Supabase email authentication and the following database objects.

| Object | Expected behavior |
| --- | --- |
| `profiles` | One profile per authenticated user with `id`, `full_name`, `phone_number` and `role`. Provision the profile when an account is created. |
| `properties` | Numeric ID, approval status, title, city, district, rental and property types, price, rooms, area, guest limit, image URL and amenities. |
| `bookings` | References to a customer and property, guest count, status, creation time and either check-in/out dates or move-in date and duration in months. |
| `phone_number_exists(p_phone_number)` | Registration currently expects a Boolean response. Review the privacy implications of revealing whether a phone number is registered. |

Before using real accounts, verify [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) and database grants. Customers should only access their own private records. Owners should only see and update requests for their properties. Enforce these restrictions in the database, including restrictions on role changes. The dashboard relies on those policies. Validate capacity, dates and overlapping reservations on the server.

## Development checks

| Command | Purpose |
| --- | --- |
| `npm test` | Run four tests for the city median calculations |
| `npm run lint` | Check JavaScript and JSX with Oxlint |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the build locally |

For static hosting, route application paths back to `index.html` so property links work on refresh.

## Planned work

I plan to connect a Java Spring Boot API to handle booking rules, then evaluate rental price estimation and personalized search. The [roadmap](docs/roadmap.md) lays out the proposed architecture, data requirements and tests. This version has no trained model or connected Spring Boot service.

## Credits

Map data comes from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The interface loads images from Unsplash and Wikimedia Commons and fonts from Google Fonts.
