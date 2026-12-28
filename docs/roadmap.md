# StayNest Development Roadmap

## Project Vision

The long-term objective of StayNest is to develop a
data-driven accommodation platform that helps renters
make informed decisions in Azerbaijan's rental market.

## Phase 1 — Current Implementation

- React-based application
- Supabase authentication
- PostgreSQL database integration
- Interactive destination maps
- Property search and filtering
- Reservation management
- Rental price analytics
- Automated calculation tests

## Phase 2 — Spring Boot Backend

The next development stage will introduce a Java Spring
Boot backend responsible for application business logic.

Planned components:

- RESTful API development
- Spring Security integration
- Role-based authorization
- Reservation conflict prevention
- Database transaction management
- Centralized exception handling
- API documentation using OpenAPI

## Phase 3 — Machine Learning

### Rental Price Prediction

The objective is to estimate monthly asking prices
for residential properties in Baku.

Potential input features:

- Property location
- District
- Number of rooms
- Total area
- Property type
- Available amenities
- Listing date

Candidate models:

- Linear Regression
- Random Forest Regression
- Gradient Boosting

### Model Evaluation

Models will be evaluated using:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)
- R-squared (R²)

Prediction performance will be compared against
a median rental price baseline using unseen listings.

A larger, appropriately sourced dataset is required
before training and evaluating these models.

## Phase 4 — Personalized Recommendations

The recommendation system will aim to rank properties
according to user preferences, budget, location
and accommodation requirements.

Potential approaches:

- Content-based filtering
- Similarity-based ranking
- Collaborative filtering when sufficient data exists

## Phase 5 — Natural Language Processing

Users will be able to describe accommodation
requirements in natural language.

Example:

"Find a two-room apartment in Baku under 1,200 AZN
per month with parking and air conditioning."

The proposed system will extract search constraints
and rank relevant accommodation options.

Supported languages are planned to include
English and Azerbaijani.

## Proposed System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Spring Boot REST API]
    A --> C[Supabase Authentication]
    B --> C
    B --> D[(PostgreSQL Database)]
    B --> E[Machine Learning Service]
    E --> F[Price Prediction]
    E --> G[Recommendation Engine]
    E --> H[Natural Language Search]
    D --> I[Data Preparation]
    I --> J[Model Training and Evaluation]
    J --> E
```

## Planned Analytics

- Rental price distributions
- District-level price comparisons
- Historical rental price trends
- Predicted versus actual asking prices
- Model prediction errors

## Development Status

Spring Boot integration, machine learning models
and intelligent recommendations are planned
future developments.

The current implementation provides the application
and descriptive analytics foundation for this work.