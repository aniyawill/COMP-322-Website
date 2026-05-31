


const TAG_LABELS = {
  safety: 'Safety',
  infra:  'Infrastructure',
  green:  'Green space',
  noise:  'Noise',
};

//default data for when the local storage is empty
const defaultIssues = [
  {
    id: 1,
    title: 'Broken streetlight on Elm & 4th',
    details: 'The streetlight has been out for three weeks. Very dark at night, feels unsafe for pedestrians.',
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

let issues = JSON.parse(localStorage.getItem('bulletin-issues')) || defaultIssues;
let issueNextId = JSON.parse(localStorage.getItem('bulletin-issue-nextid')) || 5;
let activeFilter = 'all';
let activeSort   = 'votes';

function saveIssues() {
  localStorage.setItem('bulletin-issues', JSON.stringify(issues));
  localStorage.setItem('bulletin-issue-nextid', JSON.stringify(issueNextId));
}


// Rendering
// This function reads the issues array, filters and sorts it, then builds the HTML for every card and injects it into the page

function render() {
  const container = document.getElementById('issues-list');

  //Filter by category
  let visible = activeFilter === 'all'
    ? issues
    : issues.filter(i => i.tag === activeFilter);

  //Sort by votes (highest first)
  visible = [...visible].sort((a, b) => {
    if (activeSort === 'votes')  return b.votes - a.votes; // highest votes first
    if (activeSort === 'newest') return b.id - a.id;       // highest id = most recently added
    if (activeSort === 'oldest') return a.id - b.id;       // lowest id = oldest
    return 0;
  });

  // If nothing matches, shows this message
  if (visible.length === 0) {
    container.innerHTML = '<p class="empty">No issues in this category yet.</p>';
    return;
  }

  //Build a card for each issue using a template literal
  container.innerHTML = visible.map(issue => `
    <div class="card">

      <!-- VOTE COLUMN -->
      <div class="vote-col">
        <button
          class="vote-btn up ${issue.voted === 'up' ? 'voted' : ''}"
          data-id="${issue.id}"
          data-dir="up"
          aria-label="Upvote"
        >▲</button>

        <span class="vote-count">${issue.votes}</span>

        <button
          class="vote-btn down ${issue.voted === 'down' ? 'voted' : ''}"
          data-id="${issue.id}"
          data-dir="down"
          aria-label="Downvote"
        >▼</button>
      </div>

      <!-- CARD BODY -->
      <div class="card-body">
        <div class="card-meta">
          <span class="tag ${issue.tag}">${TAG_LABELS[issue.tag]}</span>
          <span class="card-author">by ${issue.author} · ${issue.date}</span>
        </div>
        <div class="card-title">${issue.title}</div>
        <div class="card-details">${issue.details}</div>
      </div>

    </div>
  `).join('');

  // After injecting HTML, attach click listeners to every vote button
  container.querySelectorAll('.vote-btn').forEach(btn => {
    btn.addEventListener('click', handleVote);
  });
}


// Voting system
// Called whenever an upvote or downvote button is clicked.

function handleVote(e) {
  const id    = parseInt(e.currentTarget.dataset.id);
  const dir   = e.currentTarget.dataset.dir;  // 'up' or 'down'
  const issue = issues.find(i => i.id === id);

  if (!issue) return;

  if (issue.voted === dir) {
    // Clicking the same button again cancels the vote
    issue.votes += dir === 'up' ? -1 : 1;
    issue.voted  = null;
  } else {
    // Undo the old vote if there was one and then apply the new one
    if (issue.voted === 'up')   issue.votes--;
    if (issue.voted === 'down') issue.votes++;
    issue.votes += dir === 'up' ? 1 : -1;
    issue.voted  = dir;
  }

  render(); // re-draw the list with updated votes
  saveIssues();
}


// filtering
// Updates which chip is highlighted and re-renders the list.

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeFilter = chip.dataset.filter;
    render();
  });
});
//sort dropdown, runs when the sort select changes and updates activeSort and rerenders the list
document.getElementById('sort-select').addEventListener('change', e => {
  activeSort = e.target.value; // 'votes', 'newest', or 'oldest'
  render();
});

// form overlay
// Show and hide the report form.

const overlay   = document.getElementById('overlay');
const openBtn   = document.getElementById('open-form-btn');
const cancelBtn = document.getElementById('cancel-btn');

function openForm()  { overlay.classList.remove('hidden'); }
function closeForm() {
  overlay.classList.add('hidden');
  // Clear all inputs when closing
  document.getElementById('inp-title').value   = '';
  document.getElementById('inp-details').value = '';
  document.getElementById('inp-author').value  = '';
}

openBtn.addEventListener('click', openForm);
cancelBtn.addEventListener('click', closeForm);

// close if user clicks the dark backdrop (outside the form box)
overlay.addEventListener('click', e => {
  if (e.target === overlay) closeForm();
});

// Close with the Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeForm();
});


// submit new issue
// Reads the form, validates, creates a new issue object, adds it to the array, and re-renders.

document.getElementById('submit-btn').addEventListener('click', () => {
  const titleEl  = document.getElementById('inp-title');
  const detailEl = document.getElementById('inp-details');
  const authorEl = document.getElementById('inp-author');
  const catEl    = document.getElementById('inp-category');

  const title   = titleEl.value.trim();
  const details = detailEl.value.trim();
  const author  = authorEl.value.trim() || 'Anonymous';
  const tag     = catEl.value;

  // Can't submit without a title 
  if (!title) {
    titleEl.style.borderColor = '#a32d2d';
    titleEl.focus();
    setTimeout(() => { titleEl.style.borderColor = ''; }, 1500);
    return;
  }

  // Build the new issue object
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  issues.unshift({              // unshift() adds to the front of the array
    id:      issueNextId++,
    title,
    details: details || 'No additional details provided.',
    tag,
    votes:   0,
    author,
    date:    today,
    voted:   null,
  });

  closeForm();
  saveIssues();

  // Reset filter to "All" so the new issue is visible
  activeFilter = 'all';
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  document.querySelector('.chip[data-filter="all"]').classList.add('active');

  render();
});


// INIT
// Kick everything off when the page loads.
render();