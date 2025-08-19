const express = require('express');
const { randomBytes } = require('crypto');
const bodyParser = require('body-parser');
const cors = require('cors');
const axios = require('axios');

const app = express();
const commentsByPostId = {};

app.use(cors());
app.use(bodyParser.json());

// GET comments by post
app.get('/posts/:id/comments', (req, res) => {
  res.send(commentsByPostId[req.params.id] || []);
});

// POST new comment
app.post('/posts/:id/comments', async (req, res) => {
  const id = randomBytes(4).toString('hex');
  const comments = commentsByPostId[req.params.id] || [];
  const { content } = req.body;

  commentsByPostId[req.params.id] = [
    ...comments,
    { id, content, status: 'pending' }
  ];

  console.log(commentsByPostId);

  try {
    await axios.post('http://event-bus-srv:4005/events', {
      type: 'CommentCreated',
      data: {
        id,
        content,
        postId: req.params.id,
        status: 'pending'
      }
    });
    console.log('✅ Event sent: CommentCreated');
  } catch (err) {
    console.log(`❌ Failed to send CommentCreated: ${err.message}`);
  }

  res.status(201).send(commentsByPostId[req.params.id]);
});

// Receive events
app.post('/events', async (req, res) => {
  const { type, data } = req.body;

  if (type === 'CommentModerated') {
    const { id, postId, status, content } = data;
    const myComments = commentsByPostId[postId];
    const comment = myComments.find((comment) => comment.id === id);

    if (comment) {
      comment.status = status;

      try {
        await axios.post('http://event-bus-srv:4005/events', {
          type: 'CommentUpdated',
          data: {
            id,
            postId,
            content,
            status
          }
        });
        console.log('✅ Event sent: CommentUpdated');
      } catch (err) {
        console.log(`❌ Failed to send CommentUpdated: ${err.message}`);
      }
    }
  }

  res.send({});
});

app.listen(4001, (err) => {
  if (err) return console.log('❌ An error occurred on port 4001');
  console.log('✅ App listening on port 4001');
});
