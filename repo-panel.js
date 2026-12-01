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

        // 1. an <h2> heading that says "Code on GitHub"
        const heading = document.createElement("h2");
        heading.textContent = "Code on GitHub";
        this.appendChild(heading);
        // 2. this._updatedEl: a <p> that will show when the code was last updated
        this._updatedEl = document.createElement("p");
        this.appendChild(this._updatedEl);
        // 3. this._messageEl: a <p> that will show the latest commit message
        this._messageEl = document.createElement("p");
        this.appendChild(this._messageEl);
        // 4. a link (<a>) that says "View the code on GitHub" and goes to "https://github.com/" + this._repo
        const link = document.createElement("a");
        link.href = `https://github.com/${this._repo}`;
        link.textContent = "View the code on GitHub";
        link.target = "_blank";
        this.appendChild(link);
        // 5. this._button: a <button type="button"> that says "Check for updates"
        this._button = document.createElement("button");
        this._button.type = "button";
        this._button.textContent = "Check for updates";
        this.appendChild(this._button);
        // 6. this._statusEl: a <p> with role="status" for loading/success/error messages
        this._statusEl = document.createElement("p");
        this._statusEl.setAttribute("role", "status");
        this.appendChild(this._statusEl);
        this._button.addEventListener("click", () => this.loadCommit());

        // Start in the right state if the page already set compact before this ran
        this._messageEl.hidden = this.hasAttribute("compact");
    }

    async loadCommit(){
        // 1. set the status to "Checking GitHub for updates..." and disable the button
        this._statusEl.textContent = "Checking GitHub for updates...";
        this._button.disabled = true;

        try{
            const response = await fetch(`https://api.github.com/repos/${this._repo}/commits?per_page=1`);

            // 2. if the response is NOT ok, throw an Error that includes response.status
            if (!response.ok) {
                throw new Error(`GitHub API error: ${response.status}`);
            }

            const data = await response.json();
            const latest = data[0];   // the list's first item is the newest commit

            // 3. check that latest?.commit?.message AND latest?.commit?.author?.date are both strings,
            //    otherwise throw an Error("Expected a commit message and date in the response.")

            if (typeof latest?.commit?.message !== "string" || typeof latest?.commit?.author?.date !== "string") {
                throw new Error("Expected a commit message and date in the response.");
            }

            const date = new Date(latest.commit.author.date);
            this._updatedEl.textContent = "Last updated: " + date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

            // 4. show the commit message's FIRST LINE in this._messageEl, starting with "Latest commit: "
            //    hint: latest.commit.message.split("\n")[0]
            const firstLine = latest.commit.message.split("\n")[0];
            this._messageEl.textContent = "Latest commit: " + firstLine;

            // 5. set the status to "Checked at " + the current time: new Date().toLocaleTimeString()
            this._statusEl.textContent = "Checked at " + new Date().toLocaleTimeString();
        }catch(error){
            // 6. console.error the error, and set a friendly status like
            //    "Couldn't reach GitHub. Check your connection and try again."
            console.error(error);
            this._statusEl.textContent = "Couldn't reach GitHub. Check your connection and try again.";
        }finally{
            // 7. re-enable the button
            this._button.disabled = false;
        }
    }
}

customElements.define("repo-panel", RepoPanel);

const toggle = document.querySelector("#details-toggle");
const panel = document.querySelector("repo-panel");
const modeKey = "repo-panel-mode";

// copy loadMode() and saveMode() from HW5 (they only use modeKey, so they work as-is)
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


// copy applyMode(mode) from HW5, changing:
//   panel stays panel, compactButton becomes toggle,
//   "Show details" / "Hide details" become "Show commit message" / "Hide commit message"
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
    // copy the rest of your HW5 page code here:
    //   let currentMode = ...   (start "expanded", switch to "compact" if loadMode() says so)
    //   applyMode(currentMode);
    //   toggle.hidden = false;
    //   toggle.addEventListener("click", ...)  (flip currentMode, applyMode, saveMode)
    
    let currentMode = "expanded";
      if(loadMode() === "compact"){
        currentMode = "compact";
    }
    applyMode(currentMode);
    toggle.hidden = false;
    
    toggle.addEventListener("click", function(){
        currentMode = (currentMode === "expanded") ? "compact" : "expanded";
        applyMode(currentMode);
        saveMode(currentMode);
    });
}

