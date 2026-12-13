// GET /api/users - Get every user
const getUsers = (req, res) => {
  const db = req.app.locals.db;
  return res.status(200).json(db.users);
};

// GET /api/users/:id - Get one user
const getUserById = (req, res) => {
  const db = req.app.locals.db;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "User id must be a positive number" });
  }

  const user = db.users.find((user) => user.id === id);

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.status(200).json(user);
};

// POST /api/users - Add a user
const addUser = (req, res) => {
  const db = req.app.locals.db;
  const { name, email } = req.body;

  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !email.trim()
  ) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  const emailAlreadyUsed = db.users.some(
    (user) => user.email.toLowerCase() === email.trim().toLowerCase()
  );

  if (emailAlreadyUsed) {
    return res.status(400).json({ error: "That email is already registered" });
  }

  const newUser = {
    id: db.users.length
      ? Math.max(...db.users.map((user) => user.id)) + 1
      : 1,
    name: name.trim(),
    email: email.trim()
  };

  db.users.push(newUser);
  return res.status(201).json(newUser);
};

// PUT /api/users/:id - Update a user
const updateUser = (req, res) => {
  const db = req.app.locals.db;
  const id = Number(req.params.id);
  const { name, email } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "User id must be a positive number" });
  }

  const user = db.users.find((user) => user.id === id);

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !email.trim()
  ) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  const emailUsedByAnotherUser = db.users.some(
    (otherUser) =>
      otherUser.id !== id &&
      otherUser.email.toLowerCase() === email.trim().toLowerCase()
  );

  if (emailUsedByAnotherUser) {
    return res.status(400).json({ error: "That email is already registered" });
  }

  user.name = name.trim();
  user.email = email.trim();

  return res.status(200).json(user);
};

// DELETE /api/users/:id - Delete a user
const deleteUser = (req, res) => {
  const db = req.app.locals.db;
  const id = Number(req.params.id);
  const userIndex = db.users.findIndex((user) => user.id === id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "User id must be a positive number" });
  }

  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  db.users.splice(userIndex, 1);

  // Also remove this user's tickets so they do not refer to a missing user.
  db.tickets = db.tickets.filter((ticket) => ticket.userId !== id);

  return res.status(200).json({ message: "User and their tickets deleted" });
};

module.exports = {
  getUsers,
  getUserById,
  addUser,
  updateUser,
  deleteUser
};
