const express = require("express");
const fs = require("fs");
const path = require("path");

const userRoutes = require("./routes/userRoutes");
const eventRoutes = require("./routes/eventRoutes");
const ticketRoutes = require("./routes/ticketRoutes");

const app = express();
const PORT = 3000;

// Read db.json once when the server starts.
// All changes made through the API stay in this memory object.
// We never write those changes back to db.json.
const databasePath = path.join(__dirname, "db.json");
const db = JSON.parse(fs.readFileSync(databasePath, "utf8"));

// Make the same in-memory database available to every controller.
app.locals.db = db;

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the Event Ticketing System API"
  });
});

app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/tickets", ticketRoutes);

// Handle requests to routes that do not exist.
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Handle invalid JSON and unexpected server errors.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }

  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
