
"use strict";

const GITHUB_USERNAME = "riteshalone01";
const QR_API = "https://api.qrserver.com/v1/create-qr-code/";

let toastTimer;

// THEME SWITCHER
function setTheme(theme, button) {
    document.body.setAttribute("data-theme", theme);

    document.querySelectorAll(".t-dot").forEach(dot => {
        dot.classList.remove("active");
    });

    if (button) {
        button.classList.add("active");
    }
}

// SOCIALS / PROJECTS SWITCHER
function switchView(view, index, button) {
    document.querySelectorAll(".view-pane").forEach(pane => {
        pane.classList.remove("active");
    });

    document.querySelectorAll(".seg-btn").forEach(btn => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
    });

    const selectedView = document.getElementById("view-" + view);

    if (selectedView) {
        selectedView.classList.add("active");
    }

    if (button) {
        button.classList.add("active");
        button.setAttribute("aria-selected", "true");
    }

    const slider = document.getElementById("seg-slider");

    if (slider) {
        slider.style.transform = `translateX(${index * 100}%)`;
    }
}

// TOAST MESSAGE
function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

// COPY PAGE LINK
async function copyLink() {
    const link = window.location.href;

    try {
        if (!navigator.clipboard) {
            throw new Error("Clipboard unavailable");
        }

        await navigator.clipboard.writeText(link);
        showToast("Link copied! Ready to paste");

    } catch (error) {
        const input = document.createElement("textarea");

        input.value = link;
        input.style.position = "fixed";
        input.style.opacity = "0";

        document.body.appendChild(input);
        input.select();

        try {
            const copied = document.execCommand("copy");

            showToast(
                copied ? "Link copied! Ready to paste" : "Unable to copy link"
            );
        } catch (e) {
            showToast("Unable to copy link");
        }

        input.remove();
    }
}

// QR CODE POPUP
function toggleQR() {
    const modal = document.getElementById("qr-modal");
    const qrImage = document.getElementById("qr-image");
    const qrUrl = document.getElementById("qr-url");

    if (!modal) return;

    const isOpening = !modal.classList.contains("show");

    modal.classList.toggle("show", isOpening);
    modal.setAttribute("aria-hidden", String(!isOpening));

    if (isOpening) {
        const currentURL = window.location.href;

        if (qrImage) {
            qrImage.src =
                QR_API +
                "?size=220x220&data=" +
                encodeURIComponent(currentURL);
        }

        if (qrUrl) {
            qrUrl.textContent = window.location.hostname;
        }
    }
}

// ESCAPE KEY TO CLOSE QR
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        const modal = document.getElementById("qr-modal");

        if (modal && modal.classList.contains("show")) {
            toggleQR();
        }
    }
});

// FORMAT DATE
function formatDate(date) {
    if (!date) return "Unknown";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Unknown";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// RENDER GITHUB REPOSITORIES
function renderRepos(repos) {
    const container = document.getElementById("live-projects");
    const badge = document.getElementById("repo-badge");

    if (!container || !badge) return;

    badge.textContent = repos.length;
    container.innerHTML = "";

    if (repos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                No public repositories found.
                <br><br>
                <a href="https://github.com/${GITHUB_USERNAME}"
                   target="_blank"
                   rel="noopener noreferrer">
                   Visit GitHub Profile →
                </a>
            </div>
        `;
        return;
    }

    repos.forEach(repo => {
        const tile = document.createElement("a");

        tile.className = "proj-tile";
        tile.href = repo.html_url;
        tile.target = "_blank";
        tile.rel = "noopener noreferrer";

        const head = document.createElement("div");
        head.className = "proj-head";

        const name = document.createElement("span");
        name.className = "proj-name";
        name.textContent = repo.name;

        const language = document.createElement("span");
        language.className = "lang-tag";
        language.textContent = repo.language || "Other";

        head.append(name, language);

        const description = document.createElement("p");
        description.className = "proj-desc";
        description.textContent =
            repo.description || "No description available.";

        const meta = document.createElement("div");
        meta.className = "proj-meta";

        const stars = document.createElement("span");
        stars.textContent =
            `★ ${repo.stargazers_count || 0} Stars`;

        const updated = document.createElement("span");
        updated.textContent =
            "Updated: " + formatDate(repo.updated_at);

        meta.append(stars, updated);

        tile.append(head, description, meta);

        container.appendChild(tile);
    });
}

// LOAD LIVE GITHUB REPOSITORIES
async function loadRepos() {
    const container = document.getElementById("live-projects");
    const badge = document.getElementById("repo-badge");

    if (!container) return;

    try {
        const response = await fetch(
            `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`,
            {
                headers: {
                    "Accept": "application/vnd.github+json"
                }
            }
        );

        if (!response.ok) {
            throw new Error("GitHub API error: " + response.status);
        }

        const repos = await response.json();

        // Show original account's public repositories
        const publicRepos = repos
            .filter(repo => !repo.fork)
            .sort((a, b) =>
                new Date(b.updated_at) - new Date(a.updated_at)
            );

        renderRepos(publicRepos);

    } catch (error) {
        console.error("GitHub loading error:", error);

        container.innerHTML = `
            <div class="empty-state">
                Unable to load GitHub projects.
                <br>
                Please check your internet connection.
                <br><br>
                <a href="https://github.com/${GITHUB_USERNAME}"
                   target="_blank"
                   rel="noopener noreferrer">
                   Open GitHub Profile →
                </a>
            </div>
        `;

        if (badge) {
            badge.textContent = "!";
        }
    }
}

// INITIALIZE WEBSITE
document.addEventListener("DOMContentLoaded", function() {

    // Default theme
    setTheme(
        "cyan",
        document.querySelector(".t-dot.cyan")
    );

    // Load GitHub projects
    loadRepos();

});
