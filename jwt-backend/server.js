const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

const SECRET = "mysecretkey";

app.get("/", (req, res) => {
  res.send("API server running");
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "user123" && password === "password123") {
    const token = jwt.sign({ username }, SECRET, { expiresIn: "1h" });
    res.json({ token });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

app.get("/protected", authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

app.post("/logout", (req, res) => {
  res.json({ message: "Logged out" });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});