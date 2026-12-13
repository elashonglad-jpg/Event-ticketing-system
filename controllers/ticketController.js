// GET /api/tickets - Get every ticket
const getTickets = (req, res) => {
  const db = req.app.locals.db;
  return res.status(200).json(db.tickets);
};

// GET /api/tickets/:id - Get one ticket
const getTicketById = (req, res) => {
  const db = req.app.locals.db;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Ticket id must be a positive number" });
  }

  const ticket = db.tickets.find((ticket) => ticket.id === id);

  if (!ticket) {
    return res.status(404).json({ error: "Ticket not found" });
  }

  return res.status(200).json(ticket);
};

// POST /api/tickets - Book tickets
const addTicket = (req, res) => {
  const db = req.app.locals.db;
  const { userId, eventId, quantity, status } = req.body;

  if (
    userId === undefined || eventId === undefined ||
    quantity === undefined || status === undefined
  ) {
    return res.status(400).json({
      error: "userId, eventId, quantity and status are required"
    });
  }

  if (
    !Number.isInteger(userId) || userId <= 0 ||
    !Number.isInteger(eventId) || eventId <= 0 ||
    !Number.isInteger(quantity) || quantity <= 0
  ) {
    return res.status(400).json({
      error: "userId, eventId and quantity must be positive integers"
    });
  }

  if (!["booked", "cancelled"].includes(status)) {
    return res.status(400).json({
      error: "Status must be either booked or cancelled"
    });
  }

  const userExists = db.users.some((user) => user.id === userId);
  if (!userExists) {
    return res.status(400).json({ error: "The userId does not exist" });
  }

  const event = db.events.find((event) => event.id === eventId);
  if (!event) {
    return res.status(400).json({ error: "The eventId does not exist" });
  }

  // Count only tickets that are currently booked for this event.
  const alreadyBooked = db.tickets
    .filter((ticket) => ticket.eventId === eventId && ticket.status === "booked")
    .reduce((total, ticket) => total + ticket.quantity, 0);

  if (status === "booked" && alreadyBooked + quantity > event.capacity) {
    const remaining = event.capacity - alreadyBooked;
    return res.status(400).json({
      error: `Not enough tickets available. Only ${remaining} ticket(s) remain`
    });
  }

  const newTicket = {
    id: db.tickets.length
      ? Math.max(...db.tickets.map((ticket) => ticket.id)) + 1
      : 1,
    userId,
    eventId,
    quantity,
    status
  };

  db.tickets.push(newTicket);
  return res.status(201).json(newTicket);
};

// PUT /api/tickets/:id - Update a ticket
const updateTicket = (req, res) => {
  const db = req.app.locals.db;
  const id = Number(req.params.id);
  const { userId, eventId, quantity, status } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Ticket id must be a positive number" });
  }

  const ticket = db.tickets.find((ticket) => ticket.id === id);
  if (!ticket) {
    return res.status(404).json({ error: "Ticket not found" });
  }

  if (
    userId === undefined || eventId === undefined ||
    quantity === undefined || status === undefined
  ) {
    return res.status(400).json({
      error: "userId, eventId, quantity and status are required"
    });
  }

  if (
    !Number.isInteger(userId) || userId <= 0 ||
    !Number.isInteger(eventId) || eventId <= 0 ||
    !Number.isInteger(quantity) || quantity <= 0
  ) {
    return res.status(400).json({
      error: "userId, eventId and quantity must be positive integers"
    });
  }

  if (!["booked", "cancelled"].includes(status)) {
    return res.status(400).json({
      error: "Status must be either booked or cancelled"
    });
  }

  const userExists = db.users.some((user) => user.id === userId);
  if (!userExists) {
    return res.status(400).json({ error: "The userId does not exist" });
  }

  const event = db.events.find((event) => event.id === eventId);
  if (!event) {
    return res.status(400).json({ error: "The eventId does not exist" });
  }

  // Exclude the old version of this ticket before checking the new booking.
  const otherBookedQuantity = db.tickets
    .filter(
      (otherTicket) =>
        otherTicket.eventId === eventId &&
        otherTicket.status === "booked" &&
        otherTicket.id !== id
    )
    .reduce((total, otherTicket) => total + otherTicket.quantity, 0);

  if (
    status === "booked" &&
    otherBookedQuantity + quantity > event.capacity
  ) {
    const remaining = event.capacity - otherBookedQuantity;
    return res.status(400).json({
      error: `Not enough tickets available. Only ${remaining} ticket(s) remain`
    });
  }

  ticket.userId = userId;
  ticket.eventId = eventId;
  ticket.quantity = quantity;
  ticket.status = status;

  return res.status(200).json(ticket);
};

// DELETE /api/tickets/:id - Delete a ticket
const deleteTicket = (req, res) => {
  const db = req.app.locals.db;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Ticket id must be a positive number" });
  }

  const ticketIndex = db.tickets.findIndex((ticket) => ticket.id === id);

  if (ticketIndex === -1) {
    return res.status(404).json({ error: "Ticket not found" });
  }

  db.tickets.splice(ticketIndex, 1);
  return res.status(200).json({ message: "Ticket deleted successfully" });
};

module.exports = {
  getTickets,
  getTicketById,
  addTicket,
  updateTicket,
  deleteTicket
};
