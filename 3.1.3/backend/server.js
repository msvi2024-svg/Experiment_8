const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

const SECRET = "rbacsecret";

const users = [
  { username: "admin", password: "admin", role: "admin" },
  { username: "user", password: "user", role: "user" }
];

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = users.find(
    u => u.username === username && u.password === password
  );

  if (!user) return res.status(401).send("Invalid credentials");

  const token = jwt.sign(
    { username: user.username, role: user.role },
    SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token });
});

const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) return res.status(401).send("Access denied");

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.status(401).send("Invalid token");

    req.user = decoded;
    next();
  });
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin")
    return res.status(403).send("Admin only");

  next();
};

app.get("/admin", verifyToken, adminOnly, (req, res) => {
  res.json({ message: "Admin Dashboard" });
});

app.listen(5000, () =>
  console.log("RBAC Server running on port 5000")
);