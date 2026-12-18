
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

let users = [];
let nextId = 1;

// Get all users
app.get("/api/users", (req, res) => {
  res.json(users);
});

// Create user
app.post("/api/users", (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({
      message: "All fields are required."
    });
  }

  if (!["admin", "staff", "user"].includes(role)) {
    return res.status(400).json({
      message: "Invalid role."
    });
  }

  const existingUser = users.find(
    user => user.email.toLowerCase() === email.toLowerCase()
  );

  if (existingUser) {
    return res.status(409).json({
      message: "Email already exists."
    });
  }

  const newUser = {
    id: nextId++,
    name,
    email,
    password,
    role
  };

  users.push(newUser);

  res.status(201).json({
    message: "User created successfully.",
    user: { ...newUser, password: undefined }
  });
});

// Get user by ID
app.get("/api/users/:id", (req, res) => {
  const user = users.find(
    user => user.id === Number(req.params.id)
  );

  if (!user) {
    return res.status(404).json({
      message: "User not found."
    });
  }

  const { password, ...safeUser } = user;
  res.json(safeUser);
});

// Update user
app.put("/api/users/:id", (req, res) => {
  const user = users.find(
    user => user.id === Number(req.params.id)
  );

  if (!user) {
    return res.status(404).json({
      message: "User not found."
    });
  }

  const { name, email, password, role } = req.body;

  if (email && users.some(
    other => other.id !== user.id &&
      other.email.toLowerCase() === email.toLowerCase()
  )) {
    return res.status(409).json({
      message: "Email already exists."
    });
  }

  if (role && !["admin", "staff", "user"].includes(role)) {
    return res.status(400).json({
      message: "Invalid role."
    });
  }

  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = email;
  if (password !== undefined) user.password = password;
  if (role !== undefined) user.role = role;

  const { password: hiddenPassword, ...safeUser } = user;

  res.json({
    message: "User updated successfully.",
    user: safeUser
  });
});

// Delete user
app.delete("/api/users/:id", (req, res) => {
  const index = users.findIndex(
    user => user.id === Number(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({
      message: "User not found."
    });
  }

  users.splice(index, 1);

  res.json({
    message: "User deleted successfully."
  });
});

// Login
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required."
    });
  }

  const user = users.find(
    user => user.email.toLowerCase() === email.toLowerCase()
  );

  if (!user || user.password !== password) {
    return res.status(401).json({
      message: "Invalid email or password."
    });
  }

  const redirectPaths = {
    admin: "/admin.html",
    staff: "/staff.html",
    user: "/user.html"
  };

  res.json({
    message: "Login successful.",
    name: user.name,
    role: user.role,
    redirectTo: redirectPaths[user.role]
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
