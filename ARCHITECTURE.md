# Event Ticket Booking System Architecture

## 1) System Design
3-tier microservices architecture:
- Presentation tier: `frontend` (React + Nginx)
- Application tier: `auth-service`, `event-service`, `booking-service`, `payment-notification-service`
- Data tier: MongoDB (logical DB per service) + Redis lock for high concurrency booking

## 2) Service Communication
- Frontend calls auth/event/booking over REST.
- Booking calls event reserve/release internal APIs.
- Booking calls payment/notification service for payment result + simulated notification.
- Booking uses Redis `SET NX PX` lock per event to reduce race under flash-sale spikes.

## 3) Request Flow
1. User logs in and receives JWT.
2. User fetches events.
3. User requests booking.
4. Booking service locks by event in Redis.
5. Booking service reserves seat in event service atomically.
6. Booking saved as PENDING.
7. Payment service returns success/failure.
8. Success => CONFIRMED. Failure => release seat + FAILED.
9. User checks booking status endpoint/page.

## 4) Kubernetes Fit Later
This repo stops at Docker Compose stage.
For Kubernetes later: each service becomes Deployment/Service, env becomes ConfigMap/Secret, plus Ingress and HPA for booking/event scaling.
