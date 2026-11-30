const GITHUB_USERNAME = "riteshalone01";

function setTheme(theme, button) {
  document.body.dataset.theme = theme;
  document.querySelectorAll(".t-dot").forEach(dot => dot.classList.remove("active"));
  if (button) button.classList.add("active");
}

function switchView(view, index, button) {
  document.querySelectorAll(".view-pane").forEach(pane => pane.classList.remove("active"));
  document.querySelectorAll(".seg-btn").forEach(tab => {
    tab.classList.remove("active");
    tab.setAttribute("aria-selected", "false");
  });
  document.getElementById(`view-${view}`).classList.add("active");
  button.classList.add("active");
  button.setAttribute("aria-selected", "true");
  document.getElementById("seg-slider").style.transform = `translateX(${index * 100}%)`;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

async function copyLink() {
  const link = window.location.href;
  try {
    await navigator.clipboard.writeText(link);
    showToast("Profile link copied!");
  } catch {
    const field = document.createElement("textarea");
    field.value = link;
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    showToast(copied ? "Profile link copied!" : "Could not copy link");
  }
}

function toggleQR() {
  const modal = document.getElementById("qr-modal");
  const opening = !modal.classList.contains("show");
  modal.classList.toggle("show", opening);
  modal.setAttribute("aria-hidden", String(!opening));
  if (opening) {
    const pageUrl = window.location.href;
    document.getElementById("qr-url").textContent = window.location.hostname || "Local preview";
    document.getElementById("qr-image").src =
      `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(pageUrl)}`;
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderRepos(repos) {
  const container = document.getElementById("live-projects");
  document.getElementById("repo-badge").textContent = repos.length;
  if (!repos.length) {
    container.innerHTML = '<p class="empty-state">No public repositories found.</p>';
    return;
  }

  container.innerHTML = repos.map(repo => {
    const updated = repo.updated_at
      ? new Date(repo.updated_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
      : "Date unavailable";
    const language = escapeHTML(repo.language || "Code");
    const description = escapeHTML(repo.description || "No description provided.");
    return `
      <a class="proj-tile" href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener noreferrer">
        <div class="proj-head">
          <span class="proj-name">${escapeHTML(repo.name)}</span>
          <span class="lang-tag">${language}</span>
        </div>
        <p class="proj-desc">${description}</p>
        <div class="proj-meta">
          <span><i class="far fa-star"></i> ${Number(repo.stargazers_count) || 0} stars</span>
          <span>Updated ${updated}</span>
        </div>
      </a>`;
  }).join("");
}

async function loadRepos() {
  const container = document.getElementById("live-projects");
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`, {
      headers: { "Accept": "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
    const repos = await response.json();
    repos.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    renderRepos(repos);
  } catch (error) {
    console.error("Unable to load GitHub repositories:", error);
    document.getElementById("repo-badge").textContent = "!";
    container.innerHTML = `
      <div class="empty-state">
        <p>Unable to load repositories right now.</p>
        <a href="https://github.com/${GITHUB_USERNAME}?tab=repositories" target="_blank" rel="noopener noreferrer">View repositories on GitHub</a>
      </div>`;
  }
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    const modal = document.getElementById("qr-modal");
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
  }
});

loadRepos();
