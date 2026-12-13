// GET /api/events - Get every event
const getEvents = (req, res) => {
  const db = req.app.locals.db;
  return res.status(200).json(db.events);
};

// GET /api/events/:id - Get one event
const getEventById = (req, res) => {
  const db = req.app.locals.db;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Event id must be a positive number" });
  }

  const event = db.events.find((event) => event.id === id);

  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }

  return res.status(200).json(event);
};

// POST /api/events - Add an event
const addEvent = (req, res) => {
  const db = req.app.locals.db;
  const { title, venue, date, price, capacity } = req.body;

  if (
    typeof title !== "string" || !title.trim() ||
    typeof venue !== "string" || !venue.trim() ||
    typeof date !== "string" || !date.trim() ||
    price === undefined || capacity === undefined
  ) {
    return res.status(400).json({
      error: "Title, venue, date, price and capacity are required"
    });
  }

  if (
    typeof price !== "number" || !Number.isFinite(price) || price < 0 ||
    !Number.isInteger(capacity) || capacity <= 0
  ) {
    return res.status(400).json({
      error: "Price must be a non-negative number and capacity a positive integer"
    });
  }

  const newEvent = {
    id: db.events.length
      ? Math.max(...db.events.map((event) => event.id)) + 1
      : 1,
    title: title.trim(),
    venue: venue.trim(),
    date: date.trim(),
    price,
    capacity
  };

  db.events.push(newEvent);
  return res.status(201).json(newEvent);
};

// PUT /api/events/:id - Update an event
const updateEvent = (req, res) => {
  const db = req.app.locals.db;
  const id = Number(req.params.id);
  const { title, venue, date, price, capacity } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Event id must be a positive number" });
  }

  const event = db.events.find((event) => event.id === id);

  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }

  if (
    typeof title !== "string" || !title.trim() ||
    typeof venue !== "string" || !venue.trim() ||
    typeof date !== "string" || !date.trim() ||
    price === undefined || capacity === undefined
  ) {
    return res.status(400).json({
      error: "Title, venue, date, price and capacity are required"
    });
  }

  if (
    typeof price !== "number" || !Number.isFinite(price) || price < 0 ||
    !Number.isInteger(capacity) || capacity <= 0
  ) {
    return res.status(400).json({
      error: "Price must be a non-negative number and capacity a positive integer"
    });
  }

  // Do not allow the event capacity to be reduced below tickets already booked.
  const bookedQuantity = db.tickets
    .filter((ticket) => ticket.eventId === id && ticket.status === "booked")
    .reduce((total, ticket) => total + ticket.quantity, 0);

  if (capacity < bookedQuantity) {
    return res.status(400).json({
      error: `Capacity cannot be less than ${bookedQuantity} tickets already booked`
    });
  }

  event.title = title.trim();
  event.venue = venue.trim();
  event.date = date.trim();
  event.price = price;
  event.capacity = capacity;

  return res.status(200).json(event);
};

// DELETE /api/events/:id - Delete an event
const deleteEvent = (req, res) => {
  const db = req.app.locals.db;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Event id must be a positive number" });
  }

  const eventIndex = db.events.findIndex((event) => event.id === id);

  if (eventIndex === -1) {
    return res.status(404).json({ error: "Event not found" });
  }

  db.events.splice(eventIndex, 1);

  // Also remove tickets for this event to avoid references to a missing event.
  db.tickets = db.tickets.filter((ticket) => ticket.eventId !== id);

  return res.status(200).json({ message: "Event and its tickets deleted" });
};

module.exports = {
  getEvents,
  getEventById,
  addEvent,
  updateEvent,
  deleteEvent
};
