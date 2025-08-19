const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();

app.use(bodyParser.json());
const events = [];

app.post('/events', async (req, res) => {
  const event = req.body;
  events.push(event);

  const services = [
    { name: 'posts', url: 'http://posts-clusterip-srv:4000/events' },
    { name: 'comments', url: 'http://comments-clusterip-srv:4001/events' },
    { name: 'query', url: 'http://query-clusterip-srv:4002/events' },
    { name: 'moderation', url: 'http://moderation-clusterip-srv:4003/events' }
  ];

  for (let svc of services) {
    try {
      await axios.post(svc.url, event);
      console.log(`✅ Delivered event to ${svc.name}`);
    } catch (err) {
      console.log(`❌ Could not deliver to ${svc.name}: ${err.message}`);
    }
  }

  res.send({ status: 'ok' });
});

app.get('/events', (req, res) => {
  res.send(events);
});

app.listen(4005, () => {
  console.log('listening on port 4005');
});
