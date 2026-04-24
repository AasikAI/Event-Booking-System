import { Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { api, clearToken, getToken, setToken } from "./api";

function ReviewMarquee({ items, reverse = false }) {
  return (
    <div className="marqueeWrap">
      <div className={`marqueeTrack ${reverse ? "reverse" : ""}`}>
        {[...items, ...items].map((item, index) => (
          <span key={`${item}-${index}`} className="marqueeItem">{item}</span>
        ))}
      </div>
    </div>
  );
}

function Layout({ children }) {
  const navigate = useNavigate();
  const token = getToken();
  return (
    <div className="bgFx">
      <div className="blob blobOne" />
      <div className="blob blobTwo" />
      <div className="blob blobThree" />
      <div className="app">
        <header className="topbar">
          <h1>FlashTickets</h1>
          <nav>
            <Link to="/">Events</Link>
            {token ? <Link to="/booking">Booking</Link> : <Link to="/login">Login</Link>}
            {token && (
              <button className="btn" onClick={() => { clearToken(); navigate("/login"); }}>
                Logout
              </button>
            )}
          </nav>
        </header>
        <ReviewMarquee
          items={["4.9★ Loved the speed!", "No lag during flash sale", "Booking done in seconds", "Smooth login and checkout"]}
        />
        <main>{children}</main>
        <ReviewMarquee
          items={["Festival-ready UI", "Fast API response", "Reliable ticket locking", "Super vibrant experience"]}
          reverse
        />
      </div>
    </div>
  );
}

function Landing() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api.events().then((res) => setEvents(res.events)).catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <section className="hero">
        <h2>Live Events</h2>
        <p>Book first, celebrate louder. Flash sale ready ticketing with real-time protection.</p>
      </section>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {events.map((ev) => (
          <div className="card" key={ev.event_id}>
            <h3>{ev.name}</h3>
            <p>Total: {ev.total_tickets}</p>
            <p>Available: {ev.available_tickets}</p>
            <Link className="btn" to="/booking">Book Now</Link>
          </div>
        ))}
      </div>
    </div>
  );
}

function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    try {
      const payload = mode === "signup" ? form : { email: form.email, password: form.password };
      const response = mode === "signup" ? await api.signup(payload) : await api.login(payload);
      setToken(response.token);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="formWrap">
      <h2>{mode === "login" ? "Login" : "Sign Up"}</h2>
      <form onSubmit={submit}>
        {mode === "signup" && (
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        )}
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button className="btn" type="submit">Continue</button>
      </form>
      {error && <p className="error">{error}</p>}
      <button className="btn secondary" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
        {mode === "login" ? "Need an account? Sign up" : "Have an account? Login"}
      </button>
    </div>
  );
}

function Booking() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!getToken()) navigate("/login");
    api.events().then((res) => setEvents(res.events)).catch((err) => setError(err.message));
  }, [navigate]);

  async function book(eventId) {
    try {
      const response = await api.book(eventId);
      navigate(`/booking-status/${response.booking._id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <section className="hero">
        <h2>Book Tickets</h2>
        <p>High-demand event? No worries. Smart booking lock keeps seats fair and accurate.</p>
      </section>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {events.map((ev) => (
          <div className="card" key={ev.event_id}>
            <h3>{ev.name}</h3>
            <p>Available: {ev.available_tickets}</p>
            <button className="btn" onClick={() => book(ev.event_id)} disabled={ev.available_tickets <= 0}>
              {ev.available_tickets > 0 ? "Book Ticket" : "Sold Out"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Status() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.bookingStatus(id).then((res) => setBooking(res.booking)).catch((err) => setError(err.message));
  }, [id]);

  if (!getToken()) return <Navigate to="/login" />;

  return (
    <div className="card statusCard">
      <h2>Booking Status</h2>
      {error && <p className="error">{error}</p>}
      {booking && (
        <>
          <p>Booking ID: {booking._id}</p>
          <p>Event: {booking.eventId}</p>
          <p>Status: <strong>{booking.status}</strong></p>
          <p>Payment: {booking.payment?.paymentStatus || "n/a"}</p>
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/booking" element={getToken() ? <Booking /> : <Navigate to="/login" />} />
        <Route path="/booking-status/:id" element={getToken() ? <Status /> : <Navigate to="/login" />} />
      </Routes>
    </Layout>
  );
}
