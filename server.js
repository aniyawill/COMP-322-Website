// The Bulletin — Express Server
// imports
const express = require('express');
const app = express();
const PORT = 3000;



// middleware
// Parses incoming JSON request bodies without this req.body would be undefined on POST requests
app.use(express.json());

// logging middleware
// Logs the method (GET/POST) and the URL path
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next(); // pass control to the next handler
});

// Serves static files (HTML, CSS, JS) from the public folder
app.use(express.static('public'));



//In-Memory data, this replaces localStorage 
let issues = [
  {
    id: 1,
    title: 'Broken streetlight on Elm & 4th',
    details: 'The streetlight has been out for three weeks. Very dark at night — feels unsafe for pedestrians.',
    tag: 'safety',
    votes: 42,
    author: 'Maria R.',
    date: 'May 27',
    voted: null,
  },
  {
    id: 2,
    title: 'Pothole on Birch Lane getting worse',
    details: "Grown significantly after last week's rain. Cyclists have reported near-misses near number 220.",
    tag: 'infra',
    votes: 31,
    author: 'James K.',
    date: 'May 26',
    voted: null,
  },
  {
    id: 3,
    title: 'Dog waste bins needed at Maplewood Park',
    details: 'No bin stations near the east entrance. Owners are leaving waste on the path.',
    tag: 'green',
    votes: 28,
    author: 'Sara C.',
    date: 'May 24',
    voted: null,
  },
  {
    id: 4,
    title: 'Late-night noise from Oak St. Bar',
    details: 'Live music past 1am on weekdays. Multiple residents on the block have been affected.',
    tag: 'noise',
    votes: 19,
    author: 'Tom B.',
    date: 'May 22',
    voted: null,
  },
];
let issueNextId = 5;

let events = [
  {
    id: 1,
    title: 'Town Hall Meeting',
    date: '2026-06-04',
    location: 'Community Center, Room 2',
    details: 'Monthly town hall open to all residents. Agenda includes road repairs and the new park proposal.',
    author: 'District Office',
  },
  {
    id: 2,
    title: 'Park Cleanup Day',
    date: '2026-06-08',
    location: 'Maplewood Park, East Entrance',
    details: 'Bring gloves and good spirits! Bags and tools provided. All ages welcome.',
    author: 'Sara C.',
  },
  {
    id: 3,
    title: 'Farmers Market',
    date: '2026-06-15',
    location: 'Oak Street Plaza',
    details: 'Weekly market with local produce, baked goods, and crafts. Free entry.',
    author: 'Market Committee',
  },
];
let eventNextId = 4;


//  Issues routes

// GET /api/issues — return all issues
app.get('/api/issues', (req, res) => {
  res.json(issues);
});

// POST /api/issues — add a new issue
app.post('/api/issues', (req, res) => {
  const { title, details, tag, author } = req.body;

  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const newIssue = {
    id: issueNextId++,
    title,
    details: details || 'No additional details provided.',
    tag,
    votes: 0,
    author: author || 'Anonymous',
    date: today,
    voted: null,
  };

  issues.unshift(newIssue);   // add to front of array
  res.status(201).json(newIssue); // send back the created issue
});

// POST /api/issues/:id/vote — updates vote count for one issue
app.post('/api/issues/:id/vote', (req, res) => {
  const id  = parseInt(req.params.id);   // get id from the URL
  const dir = req.body.dir;              // 'up' or 'down' from the request body

  const issue = issues.find(i => i.id === id);
  if (!issue) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  // voting logic
  if (issue.voted === dir) {
    issue.votes += dir === 'up' ? -1 : 1;
    issue.voted = null;
  } else {
    if (issue.voted === 'up')   issue.votes--;
    if (issue.voted === 'down') issue.votes++;
    issue.votes += dir === 'up' ? 1 : -1;
    issue.voted = dir;
  }

  res.json(issue); // send back the updated issue
});



// Event routes


// GET /api/events — return all events
app.get('/api/events', (req, res) => {
  res.json(events);
});

// POST /api/events — add a new event
app.post('/api/events', (req, res) => {
  const { title, date, location, details, author } = req.body;

  const newEvent = {
    id: eventNextId++,
    title,
    date,
    location: location || 'Location TBD',
    details: details || 'No description provided.',
    author: author || 'Anonymous',
  };

  events.push(newEvent);
  res.status(201).json(newEvent);
});

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.url}` });
});


// 500 handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});


// start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});