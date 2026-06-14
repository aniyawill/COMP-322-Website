// The Bulletin — Frontend Events Logic
// events starts empty — loaded from server
let events = [];


// load events from server
function loadEvents() {
  fetch('/api/events')
    .then(res => res.json())
    .then(data => {
      events = data;
      renderEvents();
    })
    .catch(err => console.error('Failed to load events:', err));
}



//  date formatter
function formatDate(dateStr) {
  const d     = new Date(dateStr + 'T00:00:00');
  const month = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const day   = d.getDate();
  const full  = d.toLocaleDateString('en-US', {
    weekday: 'long',
    month:   'long',
    day:     'numeric',
    year:    'numeric',
  });
  return { month, day, full };
}


//  Render events
function renderEvents() {
  const container = document.getElementById('events-list');

  if (events.length === 0) {
    container.innerHTML = '<p class="empty">No upcoming events yet. Be the first to post one!</p>';
    return;
  }

  const sorted = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

  container.innerHTML = sorted.map(event => {
    const { month, day, full } = formatDate(event.date);
    return `
      <div class="card">
        <div class="event-date-badge">
          <span class="month">${month}</span>
          <span class="day">${day}</span>
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span class="card-author">${full}</span>
          </div>
          <div class="card-title">${event.title}</div>
          <div class="event-location">${event.location}</div>
          <div class="card-details" style="margin-top:6px">${event.details}</div>
          <div class="card-meta" style="margin-top:10px">
            <span class="card-author">Posted by ${event.author}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}



// Form - open and close
const eventOverlay = document.getElementById('event-overlay');

function openEventForm()  { eventOverlay.classList.remove('hidden'); }
function closeEventForm() {
  eventOverlay.classList.add('hidden');
  document.getElementById('evt-title').value    = '';
  document.getElementById('evt-date').value     = '';
  document.getElementById('evt-location').value = '';
  document.getElementById('evt-details').value  = '';
  document.getElementById('evt-author').value   = '';
}

document.getElementById('open-event-form-btn').addEventListener('click', openEventForm);
document.getElementById('cancel-event-btn').addEventListener('click', closeEventForm);

eventOverlay.addEventListener('click', e => {
  if (e.target === eventOverlay) closeEventForm();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeEventForm();
});



//  Submit a new event
//  Sends a POST request to the server
document.getElementById('submit-event-btn').addEventListener('click', () => {
  const titleEl    = document.getElementById('evt-title');
  const dateEl     = document.getElementById('evt-date');
  const locationEl = document.getElementById('evt-location');
  const detailsEl  = document.getElementById('evt-details');
  const authorEl   = document.getElementById('evt-author');

  const title    = titleEl.value.trim();
  const date     = dateEl.value;
  const location = locationEl.value.trim();
  const details  = detailsEl.value.trim();
  const author   = authorEl.value.trim();

  if (!title) {
    titleEl.style.borderColor = '#a32d2d';
    titleEl.focus();
    setTimeout(() => { titleEl.style.borderColor = ''; }, 1500);
    return;
  }

  if (!date) {
    dateEl.style.borderColor = '#a32d2d';
    dateEl.focus();
    setTimeout(() => { dateEl.style.borderColor = ''; }, 1500);
    return;
  }

  fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, date, location, details, author }),
  })
    .then(res => res.json())
    .then(newEvent => {
      events.push(newEvent);
      closeEventForm();
      renderEvents();
    })
    .catch(err => console.error('Failed to post event:', err));
});


//  INIT — load events from server on page load
loadEvents();