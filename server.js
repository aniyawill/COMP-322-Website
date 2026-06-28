//server.js file
//Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const { PrismaClient } = require('@prisma/client')
const { withAccelerate } = require('@prisma/extension-accelerate')

// Create the Express app and Prisma client
const app    = express();
const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
}).$extends(withAccelerate())
const PORT   = 3000;

app.use(express.json());

//Logs every request method and URL to the terminal
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(express.static('public'));

//GET all issues from the database, newest first
app.get('/api/issues', async (req, res) => {
  try {
    const issues = await prisma.issue.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(issues);
  } catch (err) {
    console.error('GET /api/issues error:', err);
    res.status(500).json({ error: 'Failed to fetch issues' });
  }
});

//POST a new issue to the database
app.post('/api/issues', async (req, res) => {
  const { title, details, tag, author } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  const validTags = ['safety', 'infra', 'green', 'noise'];
  if (!validTags.includes(tag)) {
    return res.status(400).json({ error: 'Invalid category tag' });
  }

  try {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    const newIssue = await prisma.issue.create({
      data: {
        title:   title.trim(),
        details: details?.trim() || 'No additional details provided.',
        tag,
        votes:   0,
        author:  author?.trim() || 'Anonymous',
        date:    today,
        voted:   null,
      },
    });

    res.status(201).json(newIssue);
  } catch (err) {
    console.error('POST /api/issues error:', err);
    res.status(500).json({ error: 'Failed to create issue' });
  }
});

// POST a vote (up or down) on a specific issue
app.post('/api/issues/:id/vote', async (req, res) => {
  const id  = parseInt(req.params.id);
  const { dir } = req.body;

  if (dir !== 'up' && dir !== 'down') {
    return res.status(400).json({ error: 'Invalid vote direction' });
  }

  try {
    const issue = await prisma.issue.findUnique({
      where: { id },
    });

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    let newVotes = issue.votes;
    let newVoted = issue.voted;

    if (issue.voted === dir) {
      newVotes += dir === 'up' ? -1 : 1;
      newVoted  = null;
    } else {
      if (issue.voted === 'up')   newVotes--;
      if (issue.voted === 'down') newVotes++;
      newVotes += dir === 'up' ? 1 : -1;
      newVoted  = dir;
    }

    const updatedIssue = await prisma.issue.update({
      where: { id },
      data:  { votes: newVotes, voted: newVoted },
    });

    res.json(updatedIssue);
  } catch (err) {
    console.error('POST /api/issues/:id/vote error:', err);
    res.status(500).json({ error: 'Failed to update vote' });
  }
});

//GET all events from the database, sorted by date
app.get('/api/events', async (req, res) => {
  try {
    const events = await prisma.event.findMany({
      orderBy: { date: 'asc' },
    });
    res.json(events);
  } catch (err) {
    console.error('GET /api/events error:', err);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

//POST a new event to the database
app.post('/api/events', async (req, res) => {
  const { title, date, location, details, author } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Event title is required' });
  }

  if (!date) {
    return res.status(400).json({ error: 'Event date is required' });
  }

  try {
    const newEvent = await prisma.event.create({
      data: {
        title:    title.trim(),
        date,
        location: location?.trim() || 'Location TBD',
        details:  details?.trim()  || 'No description provided.',
        author:   author?.trim()   || 'Anonymous',
      },
    });

    res.status(201).json(newEvent);
  } catch (err) {
    console.error('POST /api/events error:', err);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

//DELETE a specific issue by id
app.delete('/api/issues/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    await prisma.issue.delete({ where: { id } });
    res.json({ message: 'Issue deleted' });
  } catch (err) {
    console.error('DELETE /api/issues/:id error:', err);
    res.status(500).json({ error: 'Failed to delete issue' });
  }
});

//DELETE a specific event by id
app.delete('/api/events/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    await prisma.event.delete({ where: { id } });
    res.json({ message: 'Event deleted' });
  } catch (err) {
    console.error('DELETE /api/events/:id error:', err);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Catch any request to a route that doesn't exist
app.use((req, res, next) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.url}`,
  });
});

// Catch unexpected server errors
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

// Start the server on port 3000
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});