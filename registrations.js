const bcrypt = require("bcrypt");
const { pool } = require("./pg"); // assume PostgreSQL
const jwt = require("jsonwebtoken");

async function registerUser(id, password) {
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  await pool.query(
    "INSERT INTO login (id, password) VALUES ($1, $2)",
    [id, hashedPassword]
  );

  console.log("User registered securely");
}

// verify user and password and generate token

const SECRET_KEY = "super_secret_key"; // ⚠️ put in env variable in real apps

async function loginUser(id, password) {
  const result = await pool.query(
    "SELECT id, password FROM login WHERE id=$1",
    [id]
  );

  if (result.rows.length === 0) {
    throw new Error("User not found");
  }

  // rename destructured `id` → `dbId` to avoid conflict
  const { id: dbId, password: storedHash } = result.rows[0];

  const isMatch = await bcrypt.compare(password, storedHash);
  if (!isMatch) {
    throw new Error("Invalid password");
  }

  // Create JWT
  const token = jwt.sign(
    { userId: dbId }, // payload (no password!)
    SECRET_KEY,      // secret key
    { expiresIn: "1h" } // token expiry
  );

  console.log("Login successful, JWT issued");
  return token;
}

// Middleware to verify JWT
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "No token" });

  const token = authHeader.split(" ")[1]; // after 'Bearer'

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Invalid token" });

    req.user = decoded; // { userId }
    next();
  });
}
module.exports = { registerUser, loginUser, verifyToken };
