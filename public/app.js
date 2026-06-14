const TAG_LABELS = {
  safety: 'Safety',
  infra:  'Infrastructure',
  green:  'Green space',
  noise:  'Noise',
};

// issues starts empty — loaded from the server 
let issues       = [];
let activeFilter = 'all';
let activeSort   = 'votes';


// ============================================
//  LOAD ISSUES FROM SERVER
//  Replaces the old localStorage load at the top
//  fetch() sends a GET request to Express
//  which returns all the issues as JSON
// ============================================
function loadIssues() {
  fetch('/api/issues')
    .then(res => res.json())
    .then(data => {
      issues = data;
      render();
    })
    .catch(err => console.error('Failed to load issues:', err));
}


// ============================================
//  RENDER
//  Same as before — reads issues array,
//  filters, sorts, builds cards
// ============================================
function render() {
  const container = document.getElementById('issues-list');

  // Filter by category
  let visible = activeFilter === 'all'
    ? issues
    : issues.filter(i => i.tag === activeFilter);

  // Sort
  visible = [...visible].sort((a, b) => {
    if (activeSort === 'votes')  return b.votes - a.votes;
    if (activeSort === 'newest') return b.id - a.id;
    if (activeSort === 'oldest') return a.id - b.id;
    return 0;
  });

  // If nothing matches show this message
  if (visible.length === 0) {
    container.innerHTML = '<p class="empty">No issues in this category yet.</p>';
    return;
  }

  // Build a card for each issue
  container.innerHTML = visible.map(issue => `
    <div class="card">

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

  // Attach vote listeners after injecting HTML 
  container.querySelectorAll('.vote-btn').forEach(btn => {
    btn.addEventListener('click', handleVote);
  });
}



// Handle vote
// POST to the server and update the local array with the response
function handleVote(e) {
  const id  = parseInt(e.currentTarget.dataset.id);
  const dir = e.currentTarget.dataset.dir;

  fetch(`/api/issues/${id}/vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dir }),
  })
    .then(res => res.json())
    .then(updatedIssue => {
      // Replace the old issue in the local array with the updated one from the server
      const index = issues.findIndex(i => i.id === updatedIssue.id);
      issues[index] = updatedIssue;
      render();
    })
    .catch(err => console.error('Failed to vote:', err));
}


//  Sort dropdown
document.getElementById('sort-select').addEventListener('change', e => {
  activeSort = e.target.value;
  render();
});



// Filter chips
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeFilter = chip.dataset.filter;
    render();
  });
});



//  form - open and close
const overlay   = document.getElementById('overlay');
const openBtn   = document.getElementById('open-form-btn');
const cancelBtn = document.getElementById('cancel-btn');

function openForm()  { overlay.classList.remove('hidden'); }
function closeForm() {
  overlay.classList.add('hidden');
  document.getElementById('inp-title').value   = '';
  document.getElementById('inp-details').value = '';
  document.getElementById('inp-author').value  = '';
}

openBtn.addEventListener('click', openForm);
cancelBtn.addEventListener('click', closeForm);

overlay.addEventListener('click', e => {
  if (e.target === overlay) closeForm();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeForm();
});



// Submit new issue
// posts the sever and the response to the local array
document.getElementById('submit-btn').addEventListener('click', () => {
  const titleEl  = document.getElementById('inp-title');
  const detailEl = document.getElementById('inp-details');
  const authorEl = document.getElementById('inp-author');
  const catEl    = document.getElementById('inp-category');

  const title   = titleEl.value.trim();
  const details = detailEl.value.trim();
  const author  = authorEl.value.trim();
  const tag     = catEl.value;

  // Can't submit without a title
  if (!title) {
    titleEl.style.borderColor = '#a32d2d';
    titleEl.focus();
    setTimeout(() => { titleEl.style.borderColor = ''; }, 1500);
    return;
  }

  // POST the new issue to the server
  fetch('/api/issues', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, details, tag, author }),
  })
    .then(res => res.json())
    .then(newIssue => {
      // Add the server's version to the local array
      issues.unshift(newIssue);
      closeForm();
      // Reset filter and sort so the new issue is visible
      activeFilter = 'all';
      activeSort   = 'votes';
      document.getElementById('sort-select').value = 'votes';
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      document.querySelector('.chip[data-filter="all"]').classList.add('active');
      render();
    })
    .catch(err => console.error('Failed to post issue:', err));
});



//  INIT
//  loadIssues() replaces the old render(). This fetches from the server first, then renders
loadIssues();