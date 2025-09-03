const express = require("express");   // 
const app = express();
const port = 3000;
const { registerUser, loginUser, verifyToken } = require("./registrations");

app.use(express.json()); //

// In-memory "database"
let books = {};
let bookIdCounter = 1;

app.post("/create/user", async (req, res) => {
  const { id, password } = req.body;

  if (!id || !password) {
    return res.status(400).json({ message: "id and password are required" });
  }

  try {
    await registerUser(id, password);
    return res.status(201).json({ message: "user created" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "server error" });
  }
});

app.post("/login", async (req, res) => {
  const { id, password } = req.body;

  if (!id || !password) {
    return res.status(400).json({ message: "id and password are required" });
  }

  try {
    const token = await loginUser(id, password);
    return res.status(200).json({ token });
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: error.message });
  }
});

// Create a Book
app.post("/login/books", verifyToken, (req, res) => {
  const { title, author, year } = req.body;
  const newBook = { id: bookIdCounter++, title, author, year };
  books[newBook.id] = newBook;
  res.status(201).json(newBook);
});

// Read All Books
app.get("/login/books1", verifyToken, (req, res) => {
  res.json(Object.values(books));
});

app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});


// user model:user creation and edits and add and login
//to do list model: CRUD operations for to do list
//delete