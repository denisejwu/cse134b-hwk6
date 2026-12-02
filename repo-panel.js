class RepoPanel extends HTMLElement {
    static get observedAttributes(){
        return ["compact"];
    }

    attributeChangedCallback(name, oldValue, newValue){
        if(oldValue === newValue){
            return;
        }
        if(!this._messageEl){
            return;
        }
        this._messageEl.hidden = this.hasAttribute("compact");
    }


    connectedCallback(){
        this.render();
        this.loadCommit();
    }

    render(){
        this._repo = this.getAttribute("repo");   // e.g. "denisejwu/COGS123-trinketTrading"
        this.replaceChildren();                     // removes the no-JavaScript fallback

        const heading = document.createElement("h2");
        heading.textContent = "Code on GitHub";
        this.appendChild(heading);

        this._updatedEl = document.createElement("p");
        this.appendChild(this._updatedEl);

        this._messageEl = document.createElement("p");
        this.appendChild(this._messageEl);

        const link = document.createElement("a");
        link.href = `https://github.com/${this._repo}`;
        link.textContent = "View the code on GitHub";
        link.target = "_blank";
        this.appendChild(link);

        this._button = document.createElement("button");
        this._button.type = "button";
        this._button.textContent = "Check for updates";
        this.appendChild(this._button);

        // role="status" makes screen readers announce loading, success, and error messages
        this._statusEl = document.createElement("p");
        this._statusEl.setAttribute("role", "status");
        this.appendChild(this._statusEl);
        this._button.addEventListener("click", () => this.loadCommit());

        // Start in the right state if the page already set compact before this ran
        this._messageEl.hidden = this.hasAttribute("compact");
    }

    async loadCommit(){
        this._statusEl.textContent = "Checking GitHub for updates...";
        this._button.disabled = true;

        try{
            const response = await fetch(`https://api.github.com/repos/${this._repo}/commits?per_page=1`);

            // fetch() only rejects on network errors, so HTTP errors like 404 or 403 are checked here
            if (!response.ok) {
                throw new Error(`GitHub API error: ${response.status}`);
            }

            const data = await response.json();
            const latest = data[0];   // GitHub lists commits newest first

            // Check the fields we use before changing the page
            if (typeof latest?.commit?.message !== "string" || typeof latest?.commit?.author?.date !== "string") {
                throw new Error("Expected a commit message and date in the response.");
            }

            const date = new Date(latest.commit.author.date);
            this._updatedEl.textContent = "Last updated: " + date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

            // Show only the first line, since commit messages can have a longer body
            const firstLine = latest.commit.message.split("\n")[0];
            this._messageEl.textContent = "Latest commit: " + firstLine;

            // The time makes each update different, so screen readers announce it again
            this._statusEl.textContent = "Checked at " + new Date().toLocaleTimeString();
        }catch(error){
            console.error(error);
            this._statusEl.textContent = "Couldn't reach GitHub. Check your connection and try again.";
        }finally{
            // Runs on every path, so the button never stays disabled
            this._button.disabled = false;
        }
    }
}

customElements.define("repo-panel", RepoPanel);

const toggle = document.querySelector("#details-toggle");
const panel = document.querySelector("repo-panel");
const modeKey = "repo-panel-mode";

// localStorage can throw (for example, when storage is blocked), so both helpers catch errors
function loadMode(){
  try{
    return localStorage.getItem(modeKey);
  }catch (error){
    return null;
  }
}

function saveMode(mode){
    try{
        localStorage.setItem(modeKey, mode);
    }catch{
        console.warn("The mode preference could not be saved.");
    }
}


function applyMode(mode){
  if(mode === "compact"){
    panel.setAttribute("compact", "");
    toggle.textContent = "Show commit message";
  }else{
    panel.removeAttribute("compact");
    toggle.textContent = "Hide commit message";
  }
}

if (toggle && panel) {
    let currentMode = "expanded";
      if(loadMode() === "compact"){
        currentMode = "compact";
    }
    applyMode(currentMode);
    toggle.hidden = false;   // the button only works with JavaScript, so it starts hidden in the HTML

    toggle.addEventListener("click", function(){
        currentMode = (currentMode === "expanded") ? "compact" : "expanded";
        applyMode(currentMode);
        saveMode(currentMode);
    });
}

