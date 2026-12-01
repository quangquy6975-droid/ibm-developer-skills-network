const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Raw data endpoint - the Axios calls below fetch from here
public_users.get('/booksdata', (req, res) => {
  return res.status(200).json(books);
});

// Task 7: Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  if (!isValid(username)) {
    return res.status(409).json({ message: "User already exists" });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Task 2 / Task 11: Get all books (Axios + async/await)
public_users.get('/', async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/booksdata`);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving book list" });
  }
});

// Task 3 / Task 11: Search by ISBN (Axios + async/await)
public_users.get('/isbn/:isbn', async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/booksdata`);
    const book = response.data[req.params.isbn];
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    return res.status(200).json(book);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving book by ISBN" });
  }
});

// Task 4 / Task 11: Search by author (Axios + promise callbacks)
public_users.get('/author/:author', (req, res) => {
  const author = req.params.author.toLowerCase();
  axios.get(`${BASE_URL}/booksdata`)
    .then((response) => {
      const result = Object.keys(response.data)
        .filter((isbn) => response.data[isbn].author.toLowerCase() === author)
        .map((isbn) => ({ isbn, ...response.data[isbn] }));

      if (result.length === 0) {
        return res.status(404).json({ message: "No books found for this author" });
      }
      return res.status(200).json({ booksbyauthor: result });
    })
    .catch(() => res.status(500).json({ message: "Error retrieving books by author" }));
});

// Task 5 / Task 11: Search by title (Axios + promise callbacks)
public_users.get('/title/:title', (req, res) => {
  const title = req.params.title.toLowerCase();
  axios.get(`${BASE_URL}/booksdata`)
    .then((response) => {
      const result = Object.keys(response.data)
        .filter((isbn) => response.data[isbn].title.toLowerCase() === title)
        .map((isbn) => ({ isbn, ...response.data[isbn] }));

      if (result.length === 0) {
        return res.status(404).json({ message: "No books found with this title" });
      }
      return res.status(200).json({ booksbytitle: result });
    })
    .catch(() => res.status(500).json({ message: "Error retrieving books by title" }));
});

// Task 6: Get the reviews of a book
public_users.get('/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }
  return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
