const campus = document.getElementById("campus");

/*======================================
        LOAD ENVIRONMENT
======================================*/

loadTrees();
loadGardens();

/*======================================
        MUSEUM LIGHT ENGINE
======================================*/

const museum = document.getElementById("campus");

let museumTime = "day";

function setMuseumTime(time){

    museum.classList.remove(
        "morning",
        "day",
        "afternoon",
        "evening",
        "night"
    );

    museum.classList.add(time);
    museumTime = time;

    const root = document.documentElement;
    const sky = document.getElementById("skyOverlay");

    /*
       The museum now has a real visual day/night language.
       The centre stays readable while the surrounding campus
       becomes noticeably brighter in the day and deeper at night.
    */
    if(time === "morning"){
        root.style.setProperty("--sky-darkness",
            "linear-gradient(to bottom, rgba(255,244,214,.08), rgba(255,225,175,.03))");
        root.style.setProperty("--campus-tone", "brightness(1.03) saturate(1.04)");
    }
    else if(time === "day"){
        root.style.setProperty("--sky-darkness",
            "linear-gradient(to bottom, rgba(255,255,255,.025), rgba(255,255,255,0))");
        root.style.setProperty("--campus-tone", "brightness(1.06) saturate(1.08)");
    }
    else if(time === "afternoon"){
        root.style.setProperty("--sky-darkness",
            "linear-gradient(to bottom, rgba(255,230,170,.06), rgba(255,190,120,.035))");
        root.style.setProperty("--campus-tone", "brightness(1.03) saturate(1.05)");
    }
    else if(time === "evening"){
        root.style.setProperty("--sky-darkness",
            "radial-gradient(ellipse 58% 48% at 50% 52%, rgba(255,188,105,.08) 0%, rgba(95,55,45,.16) 58%, rgba(12,20,36,.42) 100%)");
        root.style.setProperty("--campus-tone", "brightness(.86) saturate(.94)");
    }
    else {
        root.style.setProperty("--sky-darkness",
            "radial-gradient(ellipse 46% 38% at 50% 55%, rgba(0,0,35,.05) 0%, rgba(0,0,35,.15) 44%, rgba(0,0,35,.38) 70%, rgba(0,0,35,.64) 100%)");
        root.style.setProperty("--campus-tone", "brightness(.72) saturate(.82)");
    }

    if(sky){
        sky.style.background = "var(--sky-darkness)";
    }

    updateDayNightControl();
}

function updateDayNightControl(){
    const button = document.getElementById("dayNightToggle");
    if(!button) return;

    const isNight = museumTime === "night";
    button.setAttribute("aria-pressed", String(isNight));
    button.classList.toggle("is-night", isNight);

    const labels = button.querySelectorAll(".timeLabel");
    if(labels.length >= 2){
        labels[0].classList.toggle("active", !isNight);
        labels[1].classList.toggle("active", isNight);
    }

    const hint = document.getElementById("timeHint");
    if(hint){
        hint.textContent = isNight
            ? "Night mode · click for daylight"
            : "Day mode · click for night";
    }
}

function toggleDayNight(){
    setMuseumTime(museumTime === "night" ? "day" : "night");
}

function flyTo(newX,newY,newScale=1){

    targetX = newX;

    targetY = newY;

    targetScale = newScale;

    flying = true;

}

setMuseumTime("day");

const dayNightToggle = document.getElementById("dayNightToggle");
if(dayNightToggle){
    dayNightToggle.addEventListener("click", toggleDayNight);
}

Life.start();

if (window.VoicesVisitorEngine && typeof window.VoicesVisitorEngine.startVisitors === "function") {
    window.VoicesVisitorEngine.startVisitors();
} else {
    console.warn("Visitor Engine: start function not available.");
}

/*======================================
   HALL OF HUMANITY — DIRECT EXHIBITION
   The Hall engine owns the opening action.
   No camera zoom and no intermediate panel.
======================================*/

/* Kept intentionally minimal here. The dedicated
   Hall Humanity Engine binds directly to the building
   after its exhibition has been rendered. */

/*======================================
   BUILDING NAME VISIBILITY
   Building names are kept to their original
   architectural title elements to avoid
   duplicate labels across the campus.
======================================*/



/*======================================
   AFRICAN LANGUAGES MUSEUM — VISITOR EXPERIENCE
   The museum stays clean from a distance.
   Its curated content appears when the
   building is opened, with the Igede Language
   Learning Centre as the first featured item.
======================================*/

(function setupAfricanLanguagesExperience(){

    function createExperience(){

        if(document.querySelector(".african-languages-experience-overlay")) return;

        const overlay = document.createElement("div");
        overlay.className = "african-languages-experience-overlay";

        overlay.innerHTML = `
            <div class="african-languages-experience-card" role="dialog" aria-modal="true" aria-labelledby="africanLanguagesExperienceTitle">
                <button class="african-languages-close-hit-zone" type="button" aria-label="Close African Languages Museum">×</button>

                <div class="african-languages-experience-eyebrow">AFRICAN LANGUAGES MUSEUM</div>
                <h2 id="africanLanguagesExperienceTitle">African Languages Museum</h2>

                <p class="african-languages-experience-intro">
                    Explore Africa's extraordinary linguistic diversity through language learning,
                    documentary records, cultural knowledge and living community voices.
                </p>

                <div class="african-languages-experience-list">

                    <a class="african-language-feature featured" href="/museum/academy/igede.html" aria-label="Open Igede Language Series" data-igede-centre-link="true">
                        <span class="feature-number">01</span>
                        <span class="feature-content">
                                                        <strong>Igede Language Series</strong>
                            <span>The first language series of Voices of Humanity — a living record of Igede language, pronunciation, everyday expressions and learning.</span>
                            <small>Igede Language Learning Centre · 22 lessons · Launched 26 May 2026</small>
                        </span>
                        <span class="feature-action">ENTER CENTRE →</span>
                    </a>

                    <button class="african-language-feature african-centre-entry" type="button" data-african-centre="african-voices">
                        <span class="feature-number">02</span>
                        <span class="feature-content">
                            <span class="feature-kicker">LANGUAGES OF AFRICA</span>
                            <strong>Explore African Language Voices</strong>
                            <span>Discover the museum's growing collection of African languages, documentaries and cultural records.</span>
                        </span>
                        <span class="feature-action">ENTER CENTRE →</span>
                    </button>

                    <button class="african-language-feature african-centre-entry" type="button" data-african-centre="language-culture-memory">
                        <span class="feature-number">03</span>
                        <span class="feature-content">
                            <span class="feature-kicker">DOCUMENTARY ARCHIVE</span>
                            <strong>Language, Culture &amp; Memory</strong>
                            <span>Encounter stories that connect language with identity, history, community and living heritage.</span>
                        </span>
                        <span class="feature-action">ENTER CENTRE →</span>
                    </button>

                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        /* Each African collection has its own expandable centre.
           Videos are selected inside the centre, keeping the museum entrance uncluttered. */
        overlay.querySelectorAll(".african-centre-entry").forEach(button => {
            button.addEventListener("click", function(event){
                event.preventDefault();
                event.stopPropagation();
                openAfricanCollectionCentre(button.getAttribute("data-african-centre"));
            });
        });

        function openAfricanCollectionCentre(centreId){
            const centres = {
                "african-voices": {
                    eyebrow: "LANGUAGES OF AFRICA",
                    title: "Explore African Language Voices",
                    description: "Songs, spoken expressions and documentary voices celebrating Africa's linguistic diversity."
                },
                "language-culture-memory": {
                    eyebrow: "DOCUMENTARY ARCHIVE",
                    title: "Language, Culture & Memory",
                    description: "Stories, histories and community perspectives connecting language with identity and living heritage."
                }
            };
            const centre = centres[centreId];
            if(!centre) return;
            const videos = (window.MuseumVideoCollection || []).filter(item => item.africanCentre === centreId);
            const existing = overlay.querySelector(".african-collection-centre");
            if(existing) existing.remove();

            const centrePanel = document.createElement("section");
            centrePanel.className = "african-collection-centre";
            centrePanel.setAttribute("role","dialog");
            centrePanel.setAttribute("aria-modal","true");
            centrePanel.setAttribute("aria-label",centre.title);
            centrePanel.innerHTML = `
                <div class="african-collection-centre-card">
                    <button class="african-centre-close" type="button" aria-label="Return to African Languages Museum">×</button>
                    <div class="african-languages-experience-eyebrow">${centre.eyebrow}</div>
                    <h2>${centre.title}</h2>
                    <p class="african-centre-intro">${centre.description}</p>
                    <div class="african-centre-video-grid">
                        ${videos.length ? videos.map(item => `
                            <article class="african-centre-video-card">
                                <div class="african-centre-video-meta">${item.language || "African languages"} · ${item.source || "Voices of Humanity"}</div>
                                <h3>${item.title}</h3>
                                <p>${item.description}</p>
                                <button type="button" class="feature-action african-centre-watch" data-centre-video="${item.id}">WATCH VIDEO →</button>
                            </article>
                        `).join("") : '<p class="african-centre-empty">New recordings and documentaries will be added to this collection.</p>'}
                    </div>
                </div>`;
            overlay.appendChild(centrePanel);
            overlay.classList.add("has-active-centre");

            function returnToAfricanMuseum(){
                centrePanel.remove();
                overlay.classList.remove("has-active-centre");
            }

            centrePanel.querySelector(".african-centre-close").addEventListener("click",returnToAfricanMuseum);

            /* Delegate video selection from the centre so future entries
               added to the grid automatically receive the same behaviour. */
            centrePanel.addEventListener("click",event => {
                const watch = event.target.closest(".african-centre-watch");
                if(!watch || !centrePanel.contains(watch)) return;
                event.preventDefault();
                event.stopPropagation();
                const item = videos.find(video => video.id === watch.getAttribute("data-centre-video"));
                if(!item) return;
                if(window.MuseumVideoEngine && typeof window.MuseumVideoEngine.openVideo === "function"){
                    window.MuseumVideoEngine.openVideo(item);
                }else{
                    window.open(item.videoUrl,"_blank","noopener,noreferrer");
                }
            });

            centrePanel.addEventListener("keydown",event => {
                if(event.key === "Escape") returnToAfricanMuseum();
            });
            centrePanel.querySelector(".african-centre-close").focus();
        }

        const close = overlay.querySelector(".african-languages-close-hit-zone");
        function closeExperience(event){
            if(event){
                event.preventDefault();
                event.stopImmediatePropagation();
            }
            overlay.classList.remove("open");
            overlay.hidden = true;
            overlay.setAttribute("aria-hidden","true");
            overlay.style.display = "none";
            overlay.style.visibility = "hidden";
            overlay.style.opacity = "0";
            overlay.style.pointerEvents = "none";
            overlay.style.zIndex = "-1";
            document.body.classList.remove("african-languages-overlay-open");
        }

        close.addEventListener("click", closeExperience, true);
        close.addEventListener("pointerup", closeExperience, true);
        close.addEventListener("touchend", closeExperience, true);

        overlay.addEventListener("click", function(event){
            if(event.target === overlay) closeExperience(event);
        }, true);

        document.addEventListener("keydown", function(event){
            if(event.key === "Escape" && overlay.classList.contains("open")){
                closeExperience();
            }
        });

        overlay._open = function(){
            overlay.hidden = false;
            overlay.removeAttribute("aria-hidden");
            overlay.style.display = "";
            overlay.style.visibility = "";
            overlay.style.opacity = "";
            overlay.style.pointerEvents = "";
            overlay.style.zIndex = "";
            overlay.classList.add("open");
            document.body.classList.add("african-languages-overlay-open");
            setTimeout(() => close.focus(), 100);
        };
    }

    function bind(){
        /*
           The African Languages Museum has one authoritative click owner:
           the full-building hit surface created by the continental building
           interaction engine below. Keeping a second building-level capture
           handler here caused competing click interception.
        */
        createExperience();
    }

    if(document.readyState === "loading"){
        document.addEventListener("DOMContentLoaded", bind);
    }else{
        bind();
    }

    setTimeout(bind, 500);
    setTimeout(bind, 1500);

})();


/*======================================
   CONTINENTAL BUILDING HIT SURFACES
   Africa + Americas — one authoritative
   full-building interaction surface.
======================================*/
(function setupContinentalBuildingHitSurfaces(){

    function bindWholeBuilding(id, openFunction){
        const building = document.getElementById(id);
        if(!building) return;

        building.style.pointerEvents = "auto";
        building.style.cursor = "pointer";
        building.setAttribute("tabindex","0");
        building.setAttribute("role","button");

        /* Disable pointer events on decorative children so the
           single surface below receives clicks anywhere on the
           visible building. */
        Array.from(building.children).forEach(function(child){
            if(!child.classList.contains("full-building-hit-surface")){
                child.style.pointerEvents = "none";
            }
        });

        let hit = building.querySelector(":scope > .full-building-hit-surface");
        if(!hit){
            hit = document.createElement("button");
            hit.type = "button";
            hit.className = "full-building-hit-surface";
            hit.setAttribute("aria-label",
                building.getAttribute("aria-label") || "Open museum");
            building.appendChild(hit);
        }

        hit.style.pointerEvents = "auto";
        hit.style.cursor = "pointer";
        hit.style.touchAction = "manipulation";
        hit.style.zIndex = "2147483647";

        if(hit.dataset.continentalBound !== "true"){
            hit.dataset.continentalBound = "true";

            function activate(event){
                if(event){
                    event.preventDefault();
                    event.stopPropagation();
                    if(event.stopImmediatePropagation) event.stopImmediatePropagation();
                }
                openFunction();
            }

            hit.addEventListener("click", activate, true);
            hit.addEventListener("keydown", function(event){
                if(event.key === "Enter" || event.key === " "){
                    activate(event);
                }
            }, true);
        }
    }

    function setupAmericas(){
        const building = document.getElementById("americasMuseum");
        if(!building) return;

        let overlay = document.querySelector(
            '.voh-continental-direct[data-building="americasMuseum"]'
        );

        if(!overlay){
            overlay = document.createElement("div");
            overlay.className = "voh-continental-direct";
            overlay.dataset.building = "americasMuseum";
            overlay.hidden = true;
            overlay.setAttribute("aria-hidden","true");

            overlay.innerHTML =
                '<div class="voh-continental-direct-card" role="dialog" aria-modal="true" aria-labelledby="americasMuseumTitle">' +
                    '<button type="button" class="voh-continental-direct-close" aria-label="Close Americas Languages Museum">×</button>' +
                    '<div class="voh-continental-direct-kicker">VOICES OF HUMANITY · LIVING LANGUAGE ARCHIVE</div>' +
                    '<h2 id="americasMuseumTitle">Americas Languages Museum</h2>' +
                    '<p>Explore the extraordinary linguistic diversity of North, Central and South America and the Indigenous communities whose languages carry living histories, knowledge and identity.</p>' +
                    '<div class="voh-continental-direct-grid">' +
                        '<article><span>LANGUAGES</span><strong>Living Voices</strong><p>Discover languages and the communities that keep them alive.</p></article>' +
                        '<article><span>CULTURE</span><strong>Language &amp; Identity</strong><p>Explore language as a carrier of memory, identity and knowledge.</p></article>' +
                        '<article><span>HERITAGE</span><strong>Stories That Endure</strong><p>Encounter linguistic histories preserved through living voices.</p></article>' +
                    '</div>' +
                '</div>';

            document.body.appendChild(overlay);

            const close = overlay.querySelector(".voh-continental-direct-close");

            function closeOverlay(event){
                if(event){
                    event.preventDefault();
                    event.stopImmediatePropagation();
                }
                overlay.classList.remove("open");
                overlay.hidden = true;
                overlay.setAttribute("aria-hidden","true");
                overlay.style.display = "none";
                overlay.style.visibility = "hidden";
                overlay.style.opacity = "0";
                overlay.style.pointerEvents = "none";
                overlay.style.zIndex = "-1";
                if(typeof window.returnToMuseumHomepage === "function"){
                    window.returnToMuseumHomepage();
                }
            }

            close.addEventListener("click", closeOverlay, true);
            close.addEventListener("pointerup", closeOverlay, true);
            close.addEventListener("touchend", closeOverlay, true);

            overlay.addEventListener("click", function(event){
                if(event.target === overlay) closeOverlay(event);
            }, true);

            document.addEventListener("keydown", function(event){
                if(event.key === "Escape" && overlay.classList.contains("open")){
                    closeOverlay(event);
                }
            }, true);

            overlay._open = function(){
                overlay.hidden = false;
                overlay.setAttribute("aria-hidden","false");
                overlay.style.display = "flex";
                overlay.style.visibility = "visible";
                overlay.style.opacity = "1";
                overlay.style.pointerEvents = "auto";
                overlay.style.zIndex = "2147483647";
                overlay.classList.add("open");
                setTimeout(function(){
                    if(close) close.focus();
                },80);
            };
        }

        bindWholeBuilding("americasMuseum", function(){
            if(typeof overlay._open === "function") overlay._open();
        });

    }

    function setupAfrica(){
        const building = document.getElementById("africaMuseum");
        if(!building) return;

        /* Africa's opening gesture is owned by the early recovery layer
           in museum/index.html. Do not create a second building click owner
           here; this module remains responsible for creating the exhibit
           content and for the Americas Museum interaction. */

    }

    function init(){
        setupAfrica();
        setupAmericas();
    }



    if(document.readyState === "loading"){
        document.addEventListener("DOMContentLoaded", init, {once:true});
    }else{
        init();
    }

    setTimeout(init,500);
    setTimeout(init,1500);

})();



/*======================================
   LOCALMEDIA247 — VISITOR EXPERIENCE
   One clean visitor page: today first,
   yesterday next, dated archive links,
   then the service/contact desk.
======================================*/

(function setupLocalMedia247Experience(){

    /* Render the shared newsroom data inside the LocalMedia247 building.
       This function must exist before createExperience() calls it; a missing
       renderer previously aborted the building's setup at page load. */
    function renderLivingNews(overlay){
        const feed = overlay && overlay.querySelector("#lm247LivingNewsFeed");
        if(!feed) return;

        const news = window.LocalMedia247News;
        if(!news || !Array.isArray(news.stories)){
            feed.textContent = "The live news desk is temporarily unavailable. Please check back shortly.";
            return;
        }

        const dateLabel = overlay.querySelector("#lm247TodayEyebrow");
        if(dateLabel && news.updatedLabel) dateLabel.textContent = news.updatedLabel;

        feed.replaceChildren();
        news.stories.forEach(function(story){
            if(!story || !story.headline) return;

            const article = document.createElement("article");
            article.className = "lm247-desk-story";

            if(story.imageUrl){
                const image = document.createElement("img");
                image.className = "lm247-desk-story-image";
                image.src = story.imageUrl;
                image.alt = story.imageAlt || story.headline || "LocalMedia247 news image";
                image.loading = "lazy";
                image.decoding = "async";
                article.appendChild(image);
                if(story.imageCredit){
                    const credit = document.createElement("small");
                    credit.className = "lm247-desk-story-image-credit";
                    credit.textContent = "IMAGE · " + story.imageCredit;
                    article.appendChild(credit);
                }
            }

            const kicker = document.createElement("span");
            kicker.className = "lm247-desk-kicker";
            kicker.textContent = [story.category, story.location].filter(Boolean).join(" · ").toUpperCase();
            article.appendChild(kicker);

            const heading = document.createElement("h4");
            heading.textContent = story.headline;
            article.appendChild(heading);

            if(story.summary){
                const summary = document.createElement("p");
                summary.textContent = story.summary;
                article.appendChild(summary);
            }

            if(story.source && story.url){
                const source = document.createElement("a");
                source.href = story.url;
                source.target = "_blank";
                source.rel = "noopener noreferrer";
                source.textContent = "SOURCE · " + story.source.toUpperCase();
                article.appendChild(source);
            }

            feed.appendChild(article);
        });

        if(!feed.children.length){
            feed.textContent = "No current stories are available at the moment.";
        }
    }

    function createExperience(){

        /* Hard singleton: the LocalMedia247 studio must have exactly one
           visitor overlay, even if this script is initialised more than once
           or an older page state has left a duplicate in the DOM. */
        const existingOverlays = document.querySelectorAll(".lm247-experience-overlay");
        if(existingOverlays.length){
            existingOverlays.forEach((node, index) => {
                if(index > 0) node.remove();
            });
            return document.querySelector(".lm247-experience-overlay");
        }

        const overlay = document.createElement("div");
        overlay.className = "lm247-experience-overlay";
        overlay.innerHTML = `
            <div class="lm247-experience-card" role="dialog" aria-modal="true" aria-labelledby="lm247ExperienceTitle">
                <button class="lm247-close-hit-zone" type="button" aria-label="Close LocalMedia247 information">×</button>

                <div class="lm247-experience-eyebrow">LOCALMEDIA247 MEDIA CENTER</div>
                <h2 id="lm247ExperienceTitle">Documenting Today. Preserving Tomorrow.</h2>

                <p class="lm247-experience-intro">
                    A living newsroom and digital storytelling centre for verified information,
                    research, content creation and digital communication.
                </p>

                <section class="lm247-daily-desk" aria-labelledby="lm247TodayTitle">
                    <div class="lm247-daily-desk-heading">
                        <div>
                            <span class="lm247-daily-desk-eyebrow" id="lm247TodayEyebrow">LIVE NEWS · 6 OCTOBER 2026</span>
                            <h3 id="lm247TodayTitle">Live LocalMedia247 News Desk</h3>
                        </div>
                        <span class="lm247-daily-desk-status">LIVE · ANYTIME</span>
                    </div>
                    <div id="lm247LivingNewsFeed" class="lm247-living-news-feed" aria-live="polite"></div>
                </section>

                <section class="lm247-yesterday" aria-labelledby="lm247YesterdayTitle">
                    <div class="lm247-daily-desk-heading">
                        <div>
                            <span class="lm247-daily-desk-eyebrow">YESTERDAY · 30 SEPTEMBER 2026</span>
                            <h3 id="lm247YesterdayTitle">Yesterday's Desk</h3>
                        </div>
                    </div>

                    <article class="lm247-desk-story lm247-desk-reflection">
                        <span class="lm247-desk-kicker">DAILY REFLECTION 062</span>
                        <h4>EVERY LANGUAGE CARRIES A WORLD WITHIN IT</h4>
                        <p>When we make room for another language, we make room for another way of seeing the world.</p>
                        <a href="https://www.un.org/en/observances/international-translation-day" target="_blank" rel="noopener noreferrer">SOURCE · UNITED NATIONS</a>
                    </article>

                    <article class="lm247-desk-story">
                        <span class="lm247-desk-kicker">DAILY BRIEF · 30 SEPTEMBER 2026</span>
                        <div class="lm247-desk-headlines">
                            <div>
                                <strong>🇳🇬 Nigeria</strong>
                                <p>Public health advocates called for an evidence-based tobacco harm-reduction policy alongside existing tobacco-control measures.</p>
                                <a href="https://punchng.com/nigeria-urged-to-develop-evidence-based-tobacco-harm-reduction-policy/" target="_blank" rel="noopener noreferrer">SOURCE · PUNCH</a>
                            </div>
                            <div>
                                <strong>🌍 Africa</strong>
                                <p>Aliko Dangote and Kenyan President William Ruto launched construction of a proposed $16 billion refinery project in Kenya.</p>
                                <a href="https://www.reuters.com/world/africa/dangote-launches-16-bln-east-africa-refinery-project-kenya-2026-09-30/" target="_blank" rel="noopener noreferrer">SOURCE · REUTERS</a>
                            </div>
                            <div>
                                <strong>🌎 World</strong>
                                <p>Inflation concerns, borrowing costs and geopolitical tensions kept major government bond markets under pressure.</p>
                                <a href="https://www.reuters.com/markets/global-markets-bond-markets-face-difficult-september-2026-09-30/" target="_blank" rel="noopener noreferrer">SOURCE · REUTERS</a>
                            </div>
                        </div>
                    </article>
                </section>

                <section class="lm247-archive" aria-labelledby="lm247ArchiveTitle">
                    <div class="lm247-archive-heading">
                        <span class="lm247-daily-desk-eyebrow">ARCHIVE</span>
                        <h3 id="lm247ArchiveTitle">Previous Desk Records</h3>
                        <p>Older daily reflections, briefs and newsroom records are kept by date so the current desk remains clean.</p>
                    </div>
                    <div class="lm247-archive-links">
                        <a href="https://www.facebook.com/_voicesofhumanity" target="_blank" rel="noopener noreferrer">30 SEP 2026 · Reflection 062 &amp; Daily Brief →</a>
                        <a href="https://www.facebook.com/_voicesofhumanity" target="_blank" rel="noopener noreferrer">29 SEP 2026 · Previous Daily Records →</a>
                        <a href="https://www.facebook.com/_voicesofhumanity" target="_blank" rel="noopener noreferrer">EARLIER DATES · Explore the archive →</a>
                    </div>
                </section>

                <div class="lm247-experience-grid">
                    <div>
                        <span>MEDIA</span>
                        <strong>News &amp; Media</strong>
                        <p>Verified news publishing and media communication.</p>
                    </div>
                    <div>
                        <span>RESEARCH</span>
                        <strong>Research &amp; Fact-Checking</strong>
                        <p>Careful research, verification and information development.</p>
                    </div>
                    <div>
                        <span>CONTENT</span>
                        <strong>Content Creation</strong>
                        <p>Documentary, video, social media and editorial content.</p>
                    </div>
                    <div>
                        <span>WEB</span>
                        <strong>Digital &amp; Web Services</strong>
                        <p>Websites, portfolios and digital presentation for people and organisations.</p>
                    </div>
                </div>

                <div class="lm247-contact-box">
                    <div>
                        <small>CLIENT CONNECTION DESK</small>
                        <h3>Have a story, project or business need?</h3>
                        <p>Talk directly with LocalMedia247 on WhatsApp.</p>
                        <strong>+234 806 413 7756</strong>
                    </div>
                    <a class="lm247-whatsapp" href="https://wa.me/2348064137756?text=Hello%20LocalMedia247%2C%20I%20would%20like%20to%20make%20an%20enquiry%20about%20your%20media%20and%20digital%20services." target="_blank" rel="noopener noreferrer">
                        ☏&nbsp; CHAT ON WHATSAPP
                    </a>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        /* The physical LocalMedia247 building panel is driven by the same
           live newsroom record used by the News Wall. Keep one source of
           truth so the building cannot fall behind the screen. */
        renderLivingNews(overlay);

        const close = overlay.querySelector(".lm247-close-hit-zone");

        /* Capture the close action at the overlay itself so camera/world
           handlers cannot swallow it. */
        if(close){
            /*
             * LOCALMEDIA247 CLOSE SHIELD
             * The museum has several window-level pointer handlers. A
             * pointerdown on the close button must therefore be consumed
             * without closing yet; otherwise the building underneath can
             * receive the same gesture and immediately reopen the studio.
             * The completed click then performs the actual close.
             */
            function shieldClosePointer(event){
                event.preventDefault();
                event.stopPropagation();
                if(typeof event.stopImmediatePropagation === "function"){
                    event.stopImmediatePropagation();
                }
            }

            close.addEventListener("pointerdown", shieldClosePointer, true);
            close.addEventListener("mousedown", shieldClosePointer, true);
            close.addEventListener("touchstart", shieldClosePointer, true);
            close.addEventListener("click", closeExperience, true);
            close.addEventListener("touchend", function(event){
                /* Touch devices do not always synthesize a reliable click
                   after several delegated museum handlers have consumed the
                   gesture, so close explicitly on touchend. */
                event.preventDefault();
                event.stopPropagation();
                if(typeof event.stopImmediatePropagation === "function"){
                    event.stopImmediatePropagation();
                }
                closeExperience(event);
            }, true);
        }

        overlay.addEventListener("click", function(event){
            if(event.target === overlay) closeExperience(event);
        }, true);

        document.addEventListener("keydown", function(event){
            if(event.key === "Escape" && overlay.classList.contains("open")){
                closeExperience();
            }
        });

        function closeExperience(event){
            if(event){
                event.preventDefault();
                event.stopImmediatePropagation();
            }

            /* Hard-close the LocalMedia247 visitor panel before handing
               control back to the museum homepage. This deliberately does
               not depend on the global museum close layer. */
            overlay.classList.remove("open");
            overlay.hidden = true;
            overlay.setAttribute("aria-hidden","true");
            overlay.style.display = "none";
            overlay.style.visibility = "hidden";
            overlay.style.opacity = "0";
            overlay.style.pointerEvents = "none";
            overlay.style.zIndex = "-1";
            document.body.classList.remove("lm247-overlay-open");

            /* Do not return through the global museum navigation here.
   The LocalMedia247 studio is a modal layer; closing it must simply
   return the visitor to the already-visible museum canvas. */
        }

        overlay._open = function(){
            overlay.hidden = false;
            overlay.setAttribute("aria-hidden","false");
            overlay.style.display = "flex";
            overlay.style.visibility = "visible";
            overlay.style.opacity = "1";
            overlay.style.pointerEvents = "auto";
            overlay.style.zIndex = "2147483646";
            overlay.classList.add("open");
            document.body.classList.add("lm247-overlay-open");
            setTimeout(() => close.focus(), 100);
        };

        /* Expose one authoritative opening action for the physical
           LocalMedia247 headquarters. This bypasses competing museum
           building/camera handlers while leaving the news screen separate. */
        window.__vohOpenLocalMedia247 = function(){
            const panel = document.querySelector(".lm247-experience-overlay");
            if(panel && typeof panel._open === "function"){
                panel._open();
                return true;
            }
            return false;
        };

        /* FINAL CLOSE GUARD
           Window capture runs before the museum's document-level handlers.
           This makes the close control authoritative even when another
           museum interaction layer tries to consume the same click/tap. */
        function hardCloseFromUserGesture(event){
            if(!overlay.classList.contains("open")) return;

            const path = typeof event.composedPath === "function" ? event.composedPath() : [];
            const button = path.find(node =>
                node && node.classList && (
                    node.classList.contains("lm247-experience-close") ||
                    node.classList.contains("lm247-close-hit-zone")
                )
            ) || (event.target && event.target.closest
                ? event.target.closest(".lm247-experience-close, .lm247-close-hit-zone")
                : null);

            /* Coordinate fallback: close anywhere in the intended top-right
               hit area even if another museum layer becomes the event target.
               This fixes the case where the cursor only becomes a hand near
               the upper edge of the visible close control. */
            if(!button){
                const card = overlay.querySelector(".lm247-experience-card");
                if(!card) return;
                const rect = card.getBoundingClientRect();
                const x = event.clientX;
                const y = event.clientY;
                const inCloseArea =
                    x >= rect.right - 92 &&
                    x <= rect.right - 4 &&
                    y >= rect.top + 4 &&
                    y <= rect.top + 92;
                if(!inCloseArea) return;
            }

            event.preventDefault();
            event.stopPropagation();
            if(typeof event.stopImmediatePropagation === "function"){
                event.stopImmediatePropagation();
            }

            /* Close synchronously and leave the camera/world untouched. */
            overlay.classList.remove("open");
            overlay.hidden = true;
            overlay.setAttribute("aria-hidden","true");
            overlay.style.display = "none";
            overlay.style.visibility = "hidden";
            overlay.style.opacity = "0";
            overlay.style.pointerEvents = "none";
            overlay.style.zIndex = "-1";
            document.body.classList.remove("lm247-overlay-open");
        }

        /* Capture the gesture before any museum/world interaction layer.
           All three paths are covered for mouse, pointer and touch input. */
        window.addEventListener("pointerdown", hardCloseFromUserGesture, true);
        window.addEventListener("mousedown", hardCloseFromUserGesture, true);
        window.addEventListener("touchstart", hardCloseFromUserGesture, true);
        window.addEventListener("click", hardCloseFromUserGesture, true);
        window.addEventListener("pointerup", hardCloseFromUserGesture, true);
        window.addEventListener("touchend", hardCloseFromUserGesture, true);
    }

    function enforceLocalMedia247Singleton(building){
        /* The studio has one architectural title and one visitor panel only. */
        const titles = building.querySelectorAll(".lm247Title");
        titles.forEach((node, index) => { if(index > 0) node.remove(); });

        const panels = document.querySelectorAll(".lm247-experience-overlay");
        panels.forEach((node, index) => { if(index > 0) node.remove(); });
    }

    function bind(){
        const building = document.getElementById("lm247Building");
        if(!building) return;

        enforceLocalMedia247Singleton(building);

        const overlay = createExperience();

        if(building.dataset.lm247ExperienceBound === "true") return;
        building.dataset.lm247ExperienceBound = "true";

        /* The visible headquarters is the click surface. There is no
           invisible sibling hit layer: the news wall remains a separate
           sibling above it. */
        const openBuilding = function(event){
            if(event && event.button !== undefined && event.button !== 0) return;
            if(event){
                event.preventDefault();
                if(typeof event.stopImmediatePropagation === "function"){
                    event.stopImmediatePropagation();
                }else if(typeof event.stopPropagation === "function"){
                    event.stopPropagation();
                }
            }

            const genericPanel = document.getElementById("museum-video-panel");
            if(genericPanel) genericPanel.remove();

            enforceLocalMedia247Singleton(building);

            const overlay = document.querySelector(".lm247-experience-overlay");
            if(overlay && typeof overlay._open === "function"){
                overlay._open();
            }
        };

        building.addEventListener("click", openBuilding, true);
    }

    /* The LocalMedia247 building keeps its own native action. The dedicated
       world-space building surface below is a separate target from the news screen. */
    if(document.readyState === "loading"){
        document.addEventListener("DOMContentLoaded", bind);
    }else{
        bind();
    }
    setTimeout(bind, 500);
    setTimeout(bind, 1500);

    /* Keep the LocalMedia247 architectural brand lockup strictly singular.
       Late museum initialization can rebuild building children, so enforce
       the final title shape without creating another click layer. */
    const brandObserver = new MutationObserver(() => {
        const building = document.getElementById("lm247Building");
        if(!building) return;

        const titles = building.querySelectorAll(".lm247Title");
        titles.forEach((node, index) => { if(index > 0) node.remove(); });

        const title = building.querySelector(".lm247Title");
        if(!title) return;

        title.style.textTransform = "none";

        const textNodes = Array.from(title.childNodes).filter(n => n.nodeType === Node.TEXT_NODE);
        if(textNodes.length > 0 && textNodes[0].textContent !== "LocalMedia247"){
            textNodes[0].textContent = "LocalMedia247";
        }
        textNodes.slice(1).forEach(node => node.remove());

        let subtitle = title.querySelector("span");
        if(!subtitle){
            subtitle = document.createElement("span");
            subtitle.textContent = "Documenting Today. Preserving Tomorrow.";
            title.appendChild(subtitle);
        }else if(subtitle.textContent !== "Documenting Today. Preserving Tomorrow."){
            subtitle.textContent = "Documenting Today. Preserving Tomorrow.";
        }
    });
    brandObserver.observe(document.body, {childList:true, subtree:true});

})();

