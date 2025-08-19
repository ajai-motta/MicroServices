const express = require('express');
const { randomBytes } = require('crypto');
const bodyParser = require('body-parser');
const axios = require('axios');
const cors = require('cors');

const app = express();

app.use(bodyParser.json());
app.use(cors());

const posts = {};

// Create a post
app.post('/posts/create', async (req, res) => {
  const id = randomBytes(4).toString('hex');
  const { title } = req.body;

  posts[id] = { id, title };

  try {
    await axios.post('http://event-bus-srv:4005/events', {
      type: "PostCreated",
      data: { id, title }
    });
    console.log(`✅ Event sent: PostCreated (${id})`);
  } catch (err) {
    console.log(`❌ Failed to send PostCreated: ${err.message}`);
  }

  res.status(201).send(posts[id]);
});

// Get all posts
app.get('/posts', (req, res) => {
  res.send(posts);
});

// Receive events from Event Bus (not used yet)
app.post('/events', (req, res) => {
  console.log(`📩 Event received in Posts: ${req.body.type}`);
  res.send({});
});

app.listen(4000, (err) => {
  if (err) return console.log("❌ An error occurred on server:", err.message);
  console.log('✅ Posts service listening on port 4000');
});
