
//default data for when the local storage is empty
const defaultEvents = [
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

let events = JSON.parse(localStorage.getItem('bulletin-events')) || defaultEvents;
let nextId = JSON.parse(localStorage.getItem('bulletin-event-nextid')) || 4;

function saveEvents() {
  localStorage.setItem('bulletin-events', JSON.stringify(events));
  localStorage.setItem('bulletin-event-nextid', JSON.stringify(nextId));
}




function formatDate(dateStr) {
  // adds T00:00:00 to prevent timezone issues
  const d = new Date(dateStr + 'T00:00:00');

  const month = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  // toUpperCase() turns "Jun" into "JUN" for the badge

  const day = d.getDate();
  // getDate() returns just the number — 4, 8, 15 etc.

  const full = d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  // full gives us "Wednesday, June 4, 2026"

  return { month, day, full };
  // returns an object with all three so you can use whichever is needed in the card template
}




function renderEvents() {
  const container = document.getElementById('events-list');

  // If there are no events, shows this message 
  if (events.length === 0) {
    container.innerHTML = '<p class="empty">No upcoming events yet. Be the first to post one!</p>';
    return;
  }

  // Sort by date — soonest event first
  // new Date(a.date) converts the string to a Date object
  // subtraction so it can compare
  const sorted = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

  // Build a card for each event
  container.innerHTML = sorted.map(event => {
    const { month, day, full } = formatDate(event.date);
    //pulls the three values out of the object formatDate() returns

    return `
      <div class="card">

        <!-- DATE BADGE — sits where the vote column is on issue cards -->
        <div class="event-date-badge">
          <span class="month">${month}</span>
          <span class="day">${day}</span>
        </div>

        <!-- EVENT BODY -->
        <div class="card-body">

          <div class="card-meta">
            <span class="card-author">${full}</span>
          </div>

          <div class="card-title">${event.title}</div>

          <div class="event-location">${event.location}</div>

          <div class="card-details" style="margin-top: 6px">
            ${event.details}
          </div>

          <div class="card-meta" style="margin-top: 10px">
            <span class="card-author">Posted by ${event.author}</span>
          </div>

        </div>
      </div>
    `;
  }).join('');
}



// opens and closes form

const eventOverlay = document.getElementById('event-overlay');
// Grab the overlay element once and store it

function openEventForm() {
  eventOverlay.classList.remove('hidden');
  // Removing "hidden" to make the overlay visible
}

function closeEventForm() {
  eventOverlay.classList.add('hidden');
  // Adding "hidden" hides it again

  // Clear every input so the form is blank next time
  document.getElementById('evt-title').value    = '';
  document.getElementById('evt-date').value     = '';
  document.getElementById('evt-location').value = '';
  document.getElementById('evt-details').value  = '';
  document.getElementById('evt-author').value   = '';
}

// Wire up the open and cancel buttons
document.getElementById('open-event-form-btn').addEventListener('click', openEventForm);
document.getElementById('cancel-event-btn').addEventListener('click', closeEventForm);

// Click the dark backdrop to close
eventOverlay.addEventListener('click', e => {
  if (e.target === eventOverlay) closeEventForm();
  // e.target is what was actually clicked
});

// Press Escape to close
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeEventForm();
});



// form submission

document.getElementById('submit-event-btn').addEventListener('click', () => {

  // grab all the input elements
  const titleEl    = document.getElementById('evt-title');
  const dateEl     = document.getElementById('evt-date');
  const locationEl = document.getElementById('evt-location');
  const detailsEl  = document.getElementById('evt-details');
  const authorEl   = document.getElementById('evt-author');

  //readd their values and clean them up
  const title    = titleEl.value.trim();
  const date     = dateEl.value;
  // date input gives back "YYYY-MM-DD" automatically
  const location = locationEl.value.trim();
  const details  = detailsEl.value.trim();
  const author   = authorEl.value.trim() || 'Anonymous';
  // if author space is empty, use 'Anonymous' for the name

  // validate (title and date are required)
  if (!title) {
    // Flash the border red and focus the field
    titleEl.style.borderColor = '#a32d2d';
    titleEl.focus();
    setTimeout(() => { titleEl.style.borderColor = ''; }, 1500);
    // setTimeout waits 1500ms then resets the border
    return;
  }

  if (!date) {
    dateEl.style.borderColor = '#a32d2d';
    dateEl.focus();
    setTimeout(() => { dateEl.style.borderColor = ''; }, 1500);
    return;
  }

  //build the new event object and add it to the array
  events.push({
    id:       nextId++,
    // nextId++ uses the current value then increments it
    title,
    date,
    location: location || 'Location TBD',
    // if location was left blank, uses the string stated
    details:  details  || 'No description provided.',
    author,
  });

  // close the form and refresh the list
  closeEventForm();
  saveEvents();
  renderEvents();
  // renderEvents() re-reads the events array and redraws all the cards including the new one
});



//  INIT - runs when page loads
renderEvents();