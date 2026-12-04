// Project Search: a small single-page app (HW6 extra credit).
// Two views on one page: search results (explore.html?keyword=...)
// and one project's details (explore.html?project=...).

const ENDPOINT = "https://api.oq-134b.site/validate-inputs";
const searchForm = document.querySelector("#search-form");
const keywordInput = document.querySelector("#keyword");
const statusDiv = document.querySelector("#status");
const searchButton = searchForm.querySelector("button");
const resultsList = document.querySelector("#results-list");
const resultView = document.querySelector("#results-view");
const resultHeading = resultView.querySelector("h2");
const detailView = document.querySelector("#detail-view");
const detailTitle = document.querySelector("#detail-title");
const detailMeta = document.querySelector("#detail-meta");
const detailSummary = document.querySelector("#detail-summary");
const detailList = document.querySelector("#detail-list");
const detailLink = document.querySelector("#detail-link");
const backLink = document.querySelector("#back-link");

let lastKeyword = "";   // the most recent search, for the "Back to results" link

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const keyword = keywordInput.value.trim();

  if (keyword.length < 2) {
    statusDiv.textContent = "Type at least 2 letters to search.";
    return;
  }

  // Put the keyword in the URL, then show the results for that URL
  goTo(`explore.html?keyword=${encodeURIComponent(keyword)}`);
});

async function searchKeyword(keyword) {
  statusDiv.textContent = `Searching for "${keyword}"...`;
  searchButton.disabled = true;
  try {
    // 1. POST the keyword to the course server
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: { keyword } }),
    });

    // 2. Read the server's answer and check it
    const data = await response.json();
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    if (typeof data.inputs?.keyword !== 'string') {
      throw new Error('Invalid response format: missing or invalid "inputs.keyword"');
    }
    lastKeyword = data.inputs.keyword;

    // 3. Download the projects
    const projects = await loadProjects();

    // 4. Keep the projects that contain the server's keyword
    const matchingProjects = projects.filter(function (project) {
      return (project.title + " " + project.type + " " + project.summary + " " + project.details.join(" ")).toLowerCase().includes(data.inputs.keyword.toLowerCase());
    });
    if (matchingProjects.length === 0) {
      statusDiv.textContent = `No results found for "${data.inputs.keyword}". Try another keyword.`;
      resultView.hidden = true;
      detailView.hidden = true;
      resultsList.replaceChildren();
      return;
    }

    // 5. Show the cards
    resultView.hidden = false;
    detailView.hidden = true;
    resultHeading.textContent = `Results for "${data.inputs.keyword}"`;
    resultsList.replaceChildren();   // clear the old cards
    for (const project of matchingProjects) {
      const article = document.createElement("article");
      const h3 = document.createElement("h3");
      h3.textContent = project.title;
      const p = document.createElement("p");
      p.textContent = project.summary;
      const moreInfo = document.createElement("a");
      moreInfo.className = "more-info";
      moreInfo.href = `explore.html?project=${encodeURIComponent(project.slug)}`;
      moreInfo.textContent = "More info";
      moreInfo.setAttribute("aria-label", `More info about ${project.title}`);
      // Open the detail view without reloading the page
      moreInfo.addEventListener("click", function (event) {
        event.preventDefault();
        goTo(moreInfo.href);
      });
      article.appendChild(h3);
      article.appendChild(p);
      article.appendChild(moreInfo);
      resultsList.appendChild(article);
    }
    statusDiv.textContent = `Found results for "${data.inputs.keyword}"`;
  } catch (error) {
    console.error('Error fetching data:', error);
    statusDiv.textContent = 'Error fetching data. Please try again later.';
  } finally {
    searchButton.disabled = false;
  }
}

// Downloads the project list that Eleventy publishes at projects.json
async function loadProjects() {
  const projectsResponse = await fetch("projects.json");
  if (!projectsResponse.ok) {
    throw new Error(`HTTP error! status: ${projectsResponse.status}`);
  }
  return await projectsResponse.json();
}

// Step 4: show one project's details in the detail view
async function showProject(slug) {
  try {
    const projects = await loadProjects();
    const project = projects.find(function (item) {
      return item.slug === slug;
    });
    if (!project) {
      statusDiv.textContent = "That project wasn't found. Try a search instead.";
      resultView.hidden = true;
      detailView.hidden = true;
      return;
    }

    detailTitle.textContent = project.title;
    detailMeta.textContent = `${project.type} | ${project.when}`;
    detailSummary.textContent = project.summary;
    detailList.replaceChildren();
    for (const item of project.details) {
      const li = document.createElement("li");
      li.textContent = item;
      detailList.appendChild(li);
    }
    detailLink.href = `project-${project.slug}.html`;
    backLink.href = lastKeyword ? `explore.html?keyword=${encodeURIComponent(lastKeyword)}` : "explore.html";

    resultView.hidden = true;
    detailView.hidden = false;
    statusDiv.textContent = `Showing ${project.title}`;
  } catch (error) {
    console.error('Error loading project:', error);
    statusDiv.textContent = "Couldn't load the project. Please try again.";
  }
}

backLink.addEventListener("click", function (event) {
  event.preventDefault();
  goTo(backLink.href);
});

// Step 5: change the URL without reloading the page, then show the matching view
function goTo(url) {
  history.pushState({}, "", url);
  showViewForUrl();
}

// Reads the URL and shows the matching view.
// Runs when the page loads (a shared link or a refresh) and on Back/Forward.
function showViewForUrl() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("project");
  const keyword = params.get("keyword");

  if (slug) {
    showProject(slug);
  } else if (keyword) {
    keywordInput.value = keyword;   // restore the search box
    searchKeyword(keyword);
  } else {
    keywordInput.value = "";
    resultView.hidden = true;
    detailView.hidden = true;
    statusDiv.textContent = "";
  }
}

window.addEventListener("popstate", showViewForUrl);   // Back and Forward buttons
showViewForUrl();                                      // a shared link or a refresh
