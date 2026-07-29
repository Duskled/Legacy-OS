"use strict";

/* =========================================================
   DASHBOARD SMOKE BACKGROUND
========================================================= */

const smokeCanvas = document.getElementById("smoke-canvas");

if (smokeCanvas) {
    const smokeContext = smokeCanvas.getContext("2d");

    let canvasWidth = 0;
    let canvasHeight = 0;
    let animationFrameId = null;


    /* Each line moves slightly differently. */

    const smokeLines = Array.from({ length: 45 }, (_, index) => {
        return {
            verticalPosition: index / 44,
            phase: Math.random() * Math.PI * 2,
            amplitude: 30 + Math.random() * 85,
            frequency: 0.0012 + Math.random() * 0.0015,
            speed: 0.00012 + Math.random() * 0.00012,
            thickness: 0.5 + Math.random() * 1.4,
            opacity: 0.0001 + Math.random() * 0.05
        };
    });


    function resizeSmokeCanvas() {
        const devicePixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvasWidth = window.innerWidth;
        canvasHeight = window.innerHeight;

        smokeCanvas.width = Math.floor(
            canvasWidth * devicePixelRatio
        );

        smokeCanvas.height = Math.floor(
            canvasHeight * devicePixelRatio
        );

        smokeCanvas.style.width = `${canvasWidth}px`;
        smokeCanvas.style.height = `${canvasHeight}px`;

        smokeContext.setTransform(
            devicePixelRatio,
            0,
            0,
            devicePixelRatio,
            0,
            0
        );
    }


    function drawSoftStream(time, streamIndex) {
        const baseY =
            canvasHeight *
            (
                0.16 +
                streamIndex * 0.23
            );

        smokeContext.beginPath();

        for (
            let x = -100;
            x <= canvasWidth + 100;
            x += 18
        ) {
            const y =
                baseY +
                Math.sin(
                    x * 0.002 +
                    time * 0.00008 +
                    streamIndex * 1.8
                ) *
                105 +
                Math.sin(
                    x * 0.00075 -
                    time * 0.000045 +
                    streamIndex
                ) *
                55;

            if (x === -100) {
                smokeContext.moveTo(x, y);
            } else {
                smokeContext.lineTo(x, y);
            }
        }

        smokeContext.strokeStyle =
            "rgba(170, 170, 170, 0.022)";

        smokeContext.lineWidth =
            Math.max(24, canvasWidth * 0.024);

        smokeContext.lineCap = "round";

        smokeContext.shadowColor =
            "rgba(205, 205, 205, 0.04)";

        smokeContext.shadowBlur = 32;

        smokeContext.stroke();

        smokeContext.shadowBlur = 0;
    }


    function drawSmokeLine(line, time) {
        const baseY =
            canvasHeight *
            (
                line.verticalPosition * 1.22 -
                0.11
            );

        smokeContext.beginPath();

        for (
            let x = -60;
            x <= canvasWidth + 60;
            x += 10
        ) {
            const primaryWave =
                Math.sin(
                    x * line.frequency +
                    time * line.speed +
                    line.phase
                ) *
                line.amplitude;

            const secondaryWave =
                Math.sin(
                    x * line.frequency * 0.42 -
                    time * line.speed * 0.58 +
                    line.phase * 1.7
                ) *
                line.amplitude *
                0.48;

            const slowBend =
                Math.sin(
                    x * 0.00055 +
                    time * 0.000035 +
                    line.phase
                ) *
                52;

            const y =
                baseY +
                primaryWave +
                secondaryWave +
                slowBend;

            if (x === -60) {
                smokeContext.moveTo(x, y);
            } else {
                smokeContext.lineTo(x, y);
            }
        }

        smokeContext.strokeStyle =
            `rgba(205, 205, 205, ${line.opacity})`;

        smokeContext.lineWidth = line.thickness;

        smokeContext.lineCap = "round";
        smokeContext.lineJoin = "round";

        smokeContext.stroke();
    }


    function animateSmoke(time) {
        smokeContext.clearRect(
            0,
            0,
            canvasWidth,
            canvasHeight
        );

        for (let index = 0; index < 4; index += 1) {
            drawSoftStream(time, index);
        }

        smokeLines.forEach((line) => {
            drawSmokeLine(line, time);
        });

        animationFrameId =
            window.requestAnimationFrame(animateSmoke);
    }


    function startSmokeAnimation() {
        if (animationFrameId !== null) {
            window.cancelAnimationFrame(animationFrameId);
        }

        resizeSmokeCanvas();

        animationFrameId =
            window.requestAnimationFrame(animateSmoke);
    }


    window.addEventListener(
        "resize",
        resizeSmokeCanvas
    );


    document.addEventListener(
        "visibilitychange",
        () => {
            if (document.hidden) {
                window.cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            } else {
                startSmokeAnimation();
            }
        }
    );


    startSmokeAnimation();
}

/* =========================================================
   DASHBOARD NAVIGATION
========================================================= */

const navigationItems = document.querySelectorAll(
    ".nav-item[data-page]"
);

const dashboardViews = document.querySelectorAll(
    ".dashboard-view[data-page-content]"
);

const sidebarPageLabel = document.querySelector(
    ".sidebar__label"
);


/*
    Opens the requested dashboard section and updates
    the active wooden navigation highlight.
*/

function openDashboardPage(pageName) {
    const requestedView = document.querySelector(
        `[data-page-content="${pageName}"]`
    );

    /*
        Fall back to the dashboard when an invalid page
        name somehow enters the URL.
    */

    if (!requestedView) {
        openDashboardPage("dashboard");
        return;
    }


    navigationItems.forEach((navigationItem) => {
        const isActive =
            navigationItem.dataset.page === pageName;

        navigationItem.classList.toggle(
            "active",
            isActive
        );

        if (isActive) {
            navigationItem.setAttribute(
                "aria-current",
                "page"
            );
        } else {
            navigationItem.removeAttribute(
                "aria-current"
            );
        }
    });


    dashboardViews.forEach((view) => {
        const isActive =
            view.dataset.pageContent === pageName;

        view.classList.toggle(
            "active",
            isActive
        );

        view.hidden = !isActive;
    });


    const activeNavigationItem = document.querySelector(
        `.nav-item[data-page="${pageName}"]`
    );

    const pageLabel =
    activeNavigationItem
        ?.textContent
        .trim() || "Dashboard";

if (sidebarPageLabel) {
    sidebarPageLabel.textContent = pageLabel;
}

document.title =
    `Legacy Apprentice | ${pageLabel}`;
}


/* =========================================================
   NAVIGATION CLICKS
========================================================= */

navigationItems.forEach((navigationItem) => {
    navigationItem.addEventListener("click", () => {
        const pageName =
            navigationItem.dataset.page;

        /*
            The URL hash allows direct links such as:

            dashboard.html#control
            dashboard.html#assistant
        */

        if (
            window.location.hash ===
            `#${pageName}`
        ) {
            openDashboardPage(pageName);
            return;
        }

        window.location.hash = pageName;
    });
});


/* =========================================================
   URL HASH NAVIGATION
========================================================= */

window.addEventListener("hashchange", () => {
    const pageName =
        window.location.hash
            .replace("#", "")
            .trim();

    openDashboardPage(
        pageName || "dashboard"
    );
});


/* =========================================================
   INITIAL DASHBOARD PAGE
========================================================= */

const initialPage =
    window.location.hash
        .replace("#", "")
        .trim() || "dashboard";

openDashboardPage(initialPage);

/* =========================================================
   ROBOT MODE SELECTION
========================================================= */

const modeCards = document.querySelectorAll(".mode-card[data-mode]");


function selectRobotMode(selectedCard) {
    modeCards.forEach((modeCard) => {
        const isSelected =
            modeCard === selectedCard;

        modeCard.classList.toggle(
            "selected",
            isSelected
        );

        modeCard.setAttribute(
            "aria-pressed",
            String(isSelected)
        );
    });

    const selectedMode =
        selectedCard.dataset.mode;

    sessionStorage.setItem(
        "legacyApprenticeSelectedMode",
        selectedMode
    );
}


modeCards.forEach((modeCard) => {
    modeCard.addEventListener("click", () => {
        selectRobotMode(modeCard);
    });
});


const savedMode = sessionStorage.getItem(
    "legacyApprenticeSelectedMode"
);

if (savedMode) {
    const savedModeCard = document.querySelector(
        `.mode-card[data-mode="${savedMode}"]`
    );

    if (savedModeCard) {
        selectRobotMode(savedModeCard);
    }
}