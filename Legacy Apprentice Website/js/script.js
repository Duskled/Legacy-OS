"use strict";

/* =========================================================
   ELEMENTS
========================================================= */

const smokeCanvas = document.getElementById("smoke-canvas");
const smokeContext = smokeCanvas.getContext("2d");

const connectButton = document.getElementById("connect-button");
const buttonLabel = connectButton.querySelector(
    ".connect-button__label"
);
const connectionStatus = document.getElementById(
    "connection-status"
);


/* =========================================================
   ANIMATED BACKGROUND
========================================================= */

let canvasWidth = 0;
let canvasHeight = 0;
let animationFrameId = null;


/*
    Each line has slightly different movement so the background
    does not behave like one giant synchronized curtain.
*/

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
    window.cancelAnimationFrame(animationFrameId);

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
        } else {
            startSmokeAnimation();
        }
    }
);

startSmokeAnimation();


/* =========================================================
   CONNECTION STATUS HELPERS
========================================================= */

function showStatus(message, state) {
    connectionStatus.hidden = false;
    connectionStatus.textContent = message;
    connectionStatus.dataset.state = state;
}


function hideStatus() {
    connectionStatus.hidden = true;
    connectionStatus.textContent = "";
    delete connectionStatus.dataset.state;
}


function setButtonLabel(label) {
    buttonLabel.textContent = label;
}


/* =========================================================
   RASPBERRY PI CONNECTION
========================================================= */

const ROBOT_ADDRESSES = [
    "http://legacy-apprentice.local:8000",
    "http://raspberrypi.local:8000"
];

const REQUEST_TIMEOUT = 3500;

let connectionRunning = false;


async function requestWithTimeout(url, timeout) {
    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
        controller.abort();
    }, timeout);

    try {
        return await fetch(url, {
            method: "GET",
            headers: {
                Accept: "application/json"
            },
            cache: "no-store",
            signal: controller.signal
        });
    } finally {
        window.clearTimeout(timeoutId);
    }
}


async function testRobotAddress(baseUrl) {
    try {
        const response = await requestWithTimeout(
            `${baseUrl}/api/health`,
            REQUEST_TIMEOUT
        );

        if (!response.ok) {
            return null;
        }

        const robotData = await response.json();

        if (
            robotData.robot !== "legacy-apprentice" ||
            robotData.status !== "online"
        ) {
            return null;
        }

        return {
            baseUrl,
            robotData
        };
    } catch (error) {
        console.debug(
            `No robot response from ${baseUrl}`,
            error
        );

        return null;
    }
}


async function findRobot() {
    for (const address of ROBOT_ADDRESSES) {
        showStatus(
            "Searching local Wi-Fi network…",
            "searching"
        );

        const result = await testRobotAddress(address);

        if (result) {
            return result;
        }
    }

    return null;
}


/* =========================================================
   BUTTON CLICK
========================================================= */

connectButton.addEventListener("click", async () => {
    if (connectionRunning) {
        return;
    }

    connectionRunning = true;
    connectButton.disabled = true;

    setButtonLabel("Searching");
    showStatus(
        "Looking for Legacy Apprentice…",
        "searching"
    );

    try {
        const robot = await findRobot();

        if (!robot) {
            setButtonLabel("Retry Connection");

            showStatus(
                "Robot not found. Check its power and Wi-Fi.",
                "error"
            );

            connectButton.disabled = false;
            return;
        }

        sessionStorage.setItem(
            "legacyApprenticeRobotUrl",
            robot.baseUrl
        );

        sessionStorage.setItem(
            "legacyApprenticeRobotInfo",
            JSON.stringify(robot.robotData)
        );

        setButtonLabel("Connected");

        showStatus(
            "Legacy Apprentice connected.",
            "success"
        );

        /*
        Enable this when dashboard.html exists:

        window.setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 800);
        */
    } catch (error) {
        console.error(error);

        setButtonLabel("Retry Connection");

        showStatus(
            "Connection failed. Please try again.",
            "error"
        );

        connectButton.disabled = false;
    } finally {
        connectionRunning = false;
    }
});


/* =========================================================
   INITIAL STATE
========================================================= */

hideStatus();
setButtonLabel("CONNECT ROBOT");