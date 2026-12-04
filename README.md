# DJZ Studios Portfolio

The portfolio of Denise Wu Mendez (DJZ Studios), a UC San Diego computer science student who designs and builds user-centered web apps. It's built with the Eleventy static site generator for recruiters and hiring managers who want to see my projects and code.

| Field | Value |
|-------|-------|
| Repository URL | https://github.com/denisejwu/cse134b-hwk6 |
| Website URL | https://cse134-hwk6.netlify.app/ |
| Collection index | https://cse134-hwk6.netlify.app/portfolio.html |
| Web Component page | https://cse134-hwk6.netlify.app/project-trinity.html |

## Build and preview instructions

Tested with Node.js v24.15.0 and npm 11.12.1.

| Step | Command |
|------|---------|
| Install dependencies (exact versions from `package-lock.json`) | `npm ci` |
| Build the site | `npm run build` |
| Preview the built site at http://localhost:8080/ | `npm start` |

The build writes the complete site to the **`_site/`** folder.

To deploy, upload the contents of `_site/`, or have the host build from this repository with the build command `npm run build` and the publish folder `_site`. This site is deployed on Netlify, which builds it from this repository with those same settings.

## Rebuild checks

### Part 1: Shared layout

Every page uses the layout `_includes/layouts/base.njk`, which includes the shared header (`_includes/header.njk`) and footer (`_includes/footer.njk`).

To check it, change the text in `_includes/footer.njk` (for example, `&copy; 2026 DJZ Studios`) and run `npm run build`. The change appears on every page:

- [Home](https://cse134-hwk6.netlify.app/)
- [Portfolio](https://cse134-hwk6.netlify.app/portfolio.html)
- [Film & Photography](https://cse134-hwk6.netlify.app/film.html)
- [About](https://cse134-hwk6.netlify.app/about.html)
- [Contact](https://cse134-hwk6.netlify.app/form-with-js.html)
- Every project page: [MIVO](https://cse134-hwk6.netlify.app/project-mivo.html), [SuperBlast](https://cse134-hwk6.netlify.app/project-superblast.html), [Trinity](https://cse134-hwk6.netlify.app/project-trinity.html), [DJZ Studios Portfolio Website](https://cse134-hwk6.netlify.app/project-portfolio-website.html)

### Part 2: Collection

The collection source is `_data/projects.json`. `portfolio.njk` loops through it to build the index (`portfolio.html`), and `project.njk` uses pagination to build one detail page per entry, named `project-<slug>.html`.

To check it, I added the **Trinity** entry by editing only `projects.json`, without changing any template. After running `npm run build`, Trinity appeared as a new card on the index, and its detail page was generated:

- Index: [portfolio.html](https://cse134-hwk6.netlify.app/portfolio.html)
- New detail page: [project-trinity.html](https://cse134-hwk6.netlify.app/project-trinity.html)

To repeat the check, add an object to `projects.json` with `slug`, `title`, `type`, `when`, `summary`, and `details` (a list of strings), plus `repo` (`"owner/name"`) if the project has code on GitHub, then rebuild.

## Portfolio Walkthrough

### 1. Visitor Task and Design Decisions

This site is for recruiters and hiring managers who only have a few minutes to look at my work and decide whether I have the skills and potential to join their team. One task a visitor comes to do is look through my projects to judge what I can do, and then check my actual code.

Starting at the [homepage](https://cse134-hwk6.netlify.app/), the visitor clicks **View my projects** to open the [portfolio page](https://cse134-hwk6.netlify.app/portfolio.html). There, they click **More information** on a project, such as Trinity, to open its [detail page](https://cse134-hwk6.netlify.app/project-trinity.html), where they can read what I did on the project and follow a link to the code on GitHub.

The `<repo-panel>` component is on the project detail pages, but only for projects that have a GitHub repository (the `{% if project.repo %}` check in `project.njk`). MIVO doesn't have one because it's a Figma design, not code. The panel shows when the code was last updated and the latest commit message, with a link to the code. This helps a recruiter see that the project is real and still being worked on, and lets them go straight to the code to see how I use GitHub.

The header and footer are written once and shared by every page, so I can update them in one place instead of copying the same change into every file. These files define each part of the site:

- **Shared layout:** `_includes/layouts/base.njk` (the page skeleton), which pulls in `_includes/header.njk` and `_includes/footer.njk`.
- **Page content:** `index.njk`, `portfolio.njk`, `about.njk`, `film.njk`, and `form-with-js.njk`. All the project pages come from one template, `project.njk`, filled in with data from `_data/projects.json`.
- **Component:** `repo-panel.js` (what the component does) and `repo-panel.css` (how it looks).

When I run `npm run build`, Eleventy turns my templates into finished HTML files in the `_site/` folder and copies over my CSS, JavaScript, and images. It wraps every page in the shared layout, and it uses `project.njk` to loop through the projects in `projects.json` and make one page for each: `project-mivo.html`, `project-superblast.html`, `project-trinity.html`, and `project-portfolio-website.html`. This happens once, before any visitor arrives, so the visitor's browser only receives plain HTML. On a project page, that HTML has just a heading and a link to GitHub inside `<repo-panel>`.

In the browser, the component updates only its own panel with the latest information from GitHub, so the visitor never has to reload the whole page. When a project page opens:

1. The browser shows the HTML right away, including the "View the code on GitHub" link.
2. `repo-panel.js` loads and registers the `<repo-panel>` tag, so the browser starts running the component's code.
3. The component replaces the plain link with the full panel: a heading, the link, a **Check for updates** button, and a status line that says "Checking GitHub for updates...".
4. It asks the GitHub API for the newest commit. When the answer comes back, the panel shows "Last updated:" with the date, "Latest commit:" with the commit message, and "Checked at" with the current time.
5. When the visitor clicks **Check for updates**, the component asks GitHub again and refreshes only the panel. The "Checked at" time changes to show it checked again.

The **Hide commit message** button above the panel hides or shows the commit message, and the site remembers that choice the next time the visitor comes back.

### 2. Testing and Failure Recovery

I tested the component on the deployed [Trinity project page](https://cse134-hwk6.netlify.app/project-trinity.html). To block the request, I opened DevTools, went to the **Network** tab, and changed **No throttling** to **Offline**. To turn JavaScript off, I used **Disable JavaScript** from the DevTools command menu (Ctrl+Shift+P).

**When the request succeeded:** The panel first said "Checking GitHub for updates..." and then showed "Last updated:" with the date of the newest commit, "Latest commit:" with its message, and "Checked at" with the time. This is handled by the `try` block in `loadCommit()` in `repo-panel.js`. It fetches the newest commit, checks that the response is OK, and writes the date and message into the panel.

**When I blocked the request:** After going offline, I clicked **Check for updates**. The status changed to "Couldn't reach GitHub. Check your connection and try again." The "Last updated" and "Latest commit" lines from before stayed on the screen, and the "View the code on GitHub" link still worked, so the page didn't break or go blank. This is handled by the `catch` block in `loadCommit()`, which only changes the status message, and the `finally` block, which turns the button back on so the visitor can try again.

**When I unblocked it and retried:** I changed the setting back to **No throttling** and clicked **Check for updates** again without reloading the page. The panel showed the latest commit again, and the "Checked at" time changed to the new time. The button's click listener (set up in `render()`) calls `loadCommit()` again, so only the panel updates.

**With JavaScript disabled:** The panel showed only the "Code on GitHub" heading and the "View the code on GitHub" link, so the visitor could still get to my code. The **Hide commit message** button didn't appear, so there was no button that does nothing. The navigation, every page, and the project descriptions all still worked, because Eleventy built them as plain HTML. The fallback is the heading and link written inside `<repo-panel>` in `project.njk`, and the toggle button starts with the `hidden` attribute, which only the JavaScript removes.

### 3C. Progressive Enhancement

Progressive enhancement and graceful degradation both aim for a site that still works when something is missing, but they start from opposite ends.

- **Progressive enhancement** starts with a basic version that works for everyone, then adds layers on top: HTML for the content, CSS for the layout, and JavaScript for interaction. If JavaScript is disabled or fails, the content and layout still work, because they never depended on it.
- **Graceful degradation** starts with the full-featured version built for modern browsers, then adds fallbacks so that it still works, in a reduced way, in older browsers or when a feature fails.

My site uses progressive enhancement. With JavaScript disabled, the visitor can still read every page and use the navigation; only the interactive features stop working.

On my project pages, `<repo-panel>` starts as plain HTML written in `project.njk`: a "Code on GitHub" heading and a "View the code on GitHub" link. With JavaScript off, the visitor sees that heading and link, so they can still read about the project and get to my code; only the interactive parts are missing (see the last test in Question 2). With JavaScript on, `repo-panel.js` adds live information from GitHub on top: the date the code was last updated, the latest commit message, and a **Check for updates** button. The **Hide commit message** button also starts with the `hidden` attribute and only appears when JavaScript runs, so a visitor without JavaScript never sees a button that does nothing.

### 4A. The API Is Frequently Unavailable

I would keep the page useful by making sure the visitor always sees the project's content, even when GitHub can't be reached.

**Design decision:** Right now, if GitHub is down when a visitor opens a project page, the panel only shows the link and "Couldn't reach GitHub," with no date or commit. I would have the component remember the last commit it successfully loaded and show that instead, with a clear label such as "Showing saved info from December 1 at 3:05 PM. Couldn't reach GitHub, so this may be out of date." When the live request works, the status still says "Checked at" with the time, so the visitor can always tell whether the information is live or saved. I chose to save it in the browser instead of having Eleventy fetch the commit at build time, because build-time data would only be as new as my last deploy, and a GitHub outage during the build could break it.

**Technical approach:** Only `repo-panel.js` would change much. Nothing changes in `project.njk` or `projects.json`, so adding a new project works the same as before.

- In the `try` block of `loadCommit()`, after showing the commit, the component would save the date, the commit message, and the time it checked to `localStorage` (with `JSON.stringify()`). It would use a different key for each repository, such as `"repo-panel-" + this._repo`, so the Trinity and SuperBlast pages don't overwrite each other.
- In the `catch` block, instead of only showing an error, it would read the saved data (with `JSON.parse()`). If saved data exists, it shows it with the "saved info" label. If nothing is saved, for example on a visitor's first visit, it shows the same error message as now, and the "View the code on GitHub" link still works.
- Both the saving and the loading would be wrapped in `try`/`catch`, the same way my `saveMode()` and `loadMode()` functions already handle `localStorage`, so the panel still works if the browser blocks storage.
- In `repo-panel.css`, saved info could get a lighter or italic style so it looks different from live info.

**Tradeoff:** Saved information can be out of date. If the label isn't clear, a recruiter could think an old commit is the newest one, which is why the label always includes the time it was saved. It also only helps visitors who have opened the page before; a first-time visitor during an outage still sees only the link.

**How I would test it:**

1. Open `project-trinity.html` while online. The live commit appears with "Checked at," and in DevTools, under **Application**, then **Local Storage**, the saved entry appears.
2. In the **Network** tab, block the GitHub request (right-click it, then **Block request URL**) and reload. The panel should show the saved commit with the "saved info" label.
3. Clear the site's storage in the **Application** tab and reload, with the request still blocked. The panel should show the error message and the link, without breaking.
4. Unblock the request and click **Check for updates**. The live commit and "Checked at" should come back, and the saved-info label should go away.
5. Repeat on `project-superblast.html` to check that each project shows its own saved commit.

### 5. Evaluate an AI Code Review

I gave an AI assistant the `loadCommit()` method from `repo-panel.js` with the assignment's maintainability prompt. Its full response:

![AI review, part 1: what makes loadCommit easy to maintain, and the suggestion to move the response checking into a parseLatestCommit helper](readme-images/ai-review-1.png)

![AI review, part 2: the benefit, the tradeoff, and how to check that the behavior still works](readme-images/ai-review-2.png)

![AI review, part 3: a side note about the numbered comments, and the extra context it asked for](readme-images/ai-review-3.png)

**What the AI recommended:** It said the `try`/`catch`/`finally` structure already makes `loadCommit()` easy to maintain, because `finally` re-enables the button on every path. Its one improvement was to move the response checking (picking the first commit, checking that the message and date are strings, and taking the first line) into a separate `parseLatestCommit()` function that doesn't touch the page, so `loadCommit()` would only fetch and update the panel. It also pointed out that my numbered comments read like assignment instructions.

**What my code supports:**

- The `finally` block in `loadCommit()` runs on every path. In Question 2, the button came back after both a successful check and a blocked request.
- `loadCommit()` does mix three jobs: the `fetch()`, the checks on the response, and the lines that write `textContent` into `this._updatedEl`, `this._messageEl`, and `this._statusEl`.

**What my code contradicts:**

- The main benefit was that the helper could be tested "without a browser page." That isn't true for my file as it is. `repo-panel.js` runs `class RepoPanel extends HTMLElement`, `customElements.define()`, and `document.querySelector()` as soon as it loads, and those only exist in a browser. My `package.json` also has no test tool, only the `build` and `start` scripts. To get that benefit, the helper would need its own file.
- It suggested testing a 404 by pointing `_repo` at a repository that doesn't exist. Changing the `repo` attribute wouldn't do that, because `observedAttributes` only lists `"compact"` and `render()` reads `repo` only once. I would set `_repo` from the Console instead.
- It asked where `_repo` and the elements are set. There's no constructor: `render()` creates them, and `loadCommit()` runs from `connectedCallback()` and from the button's click listener.

**My decision: revise.** I adopted the side note right away: I replaced the numbered assignment comments in `repo-panel.js` with comments that explain why the code does something, such as why the `response.ok` check is needed. For the main suggestion, I agree with the AI's own tradeoff. `loadCommit()` is about 40 lines, so splitting it now would mostly add a second function to jump between. I would make the change when the component grows, for example when adding the saved-info feature from Question 4A, which would add saving and loading to `loadCommit()`. At that point, I would put `parseLatestCommit()` in its own small file so it can actually be tested outside the browser.

**What I would test before making the change:**

1. Before changing anything, write down what the Trinity page's panel shows: the "Last updated" date, the "Latest commit" text, and the status.
2. After the change, check that exactly the same text appears.
3. Repeat the Question 2 tests: success, blocked with **Offline**, and retry after unblocking. Setting the Network tab to **Slow 3G** makes it easy to see that the button is disabled while loading and comes back afterward.
4. Test the HTTP-error path: in the Console, run `document.querySelector("repo-panel")._repo = "denisejwu/does-not-exist"` and click **Check for updates**. The Console should show `GitHub API error: 404`, and the panel should show the friendly error message.
5. If `parseLatestCommit()` gets its own file, test it with fake data: a normal commit, a multi-line message (only the first line should come back), an empty array, and a commit missing `author.date` (the last two should throw the same error as now).

## Extra credit

**Project Search, a single-page app:** https://cse134-hwk6.netlify.app/explore.html

A visitor searches my projects by keyword, opens one project's details, and can share either view by URL, such as [explore.html?keyword=ux](https://cse134-hwk6.netlify.app/explore.html?keyword=ux) or [explore.html?project=trinity](https://cse134-hwk6.netlify.app/explore.html?project=trinity). All the code is in `explore.js`, and the page is `explore.njk`.

- **Submit handler:** `searchForm.addEventListener("submit", ...)`. It calls `event.preventDefault()`, reads and trims the keyword, requires at least 2 letters, and then calls `goTo()` to put the keyword in the URL and run the search.
- **Method, headers, and body:** `searchKeyword()` calls `fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inputs: { keyword } }) })`, where `ENDPOINT` is `https://api.oq-134b.site/validate-inputs`. It checks `response.ok` and that `data.inputs.keyword` is a string. If anything fails, the status says "Error fetching data. Please try again later." and the Search button is turned back on in `finally`, so the visitor can retry.
- **Updating the result:** after the server answers, `searchKeyword()` downloads `projects.json`, keeps the projects that contain the keyword **the server returned** (`data.inputs.keyword`), and builds one card per match, or shows "No results found" when nothing matches. `showProject()` fills in the detail view. `showViewForUrl()` reads the URL with `URLSearchParams`, so a shared link or a refresh opens the same view. It also runs on `popstate`, so Back and Forward restore the previous view and the keyword in the search box.
- **Without `preventDefault()`:** the browser would submit the form the normal way and load `explore.html?keyword=...` as a new page. The whole page would reload, the `fetch()` already in progress would be cancelled, and the results would only appear because the reloaded page runs the search again from the URL. That means a full reload and a second request instead of updating one part of the page, so it would no longer be a single-page app.
