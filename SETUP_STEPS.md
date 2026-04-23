# Setup Steps

## Prerequisites
- Docker Desktop
- Docker Compose v2+

## Configure Environment
Review/edit these files if needed:
- `frontend/.env`
- `auth-service/.env`
- `event-service/.env`
- `booking-service/.env`
- `payment-notification-service/.env`

Important:
- `JWT_SECRET` must match auth/event/booking services.
- `SERVICE_TOKEN` must match event-service and booking-service.

## Run Application
From project root:

```bash
docker compose up --build
```

## Access URLs
- Frontend: http://localhost:3000
- Auth health: http://localhost:4001/health
- Event health: http://localhost:4002/health
- Booking health: http://localhost:4003/health
- Payment health: http://localhost:4004/health

## Manual Test Flow
1. Signup/Login in frontend.
2. Open landing page for events.
3. Open booking page and book ticket.
4. Check booking status page.
5. Run multiple rapid bookings to see lock/stock behavior.

## Redis Setup
No manual Redis setup needed in compose mode.
