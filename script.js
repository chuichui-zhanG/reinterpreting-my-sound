let mic;
let microphoneActive = false;

let volume = 0;
let smoothedVolume = 0;

let systemCreated = false;
let userHasChangedResult = false;

let colour = "#00ffff";
let shape = "circle";
let movement = "slow";

const soundThreshold = 0.015;

const startButton = document.getElementById("start");
const stopButton = document.getElementById("stop");
const resetButton = document.getElementById("reset");

const colourInput = document.getElementById("colour");
const shapeInput = document.getElementById("shape");
const movementInput = document.getElementById("movement");

const statusText = document.getElementById("status");
const systemText = document.getElementById("systemText");
const userText = document.getElementById("userText");


startButton.addEventListener("click", async function () {
    try {
        await userStartAudio();

        if (!mic) {
            mic = new p5.AudioIn();
        }

        mic.start(
            function () {
                microphoneActive = true;

                statusText.textContent =
                    "Microphone active. Make a sound.";

                startButton.disabled = true;
                stopButton.disabled = false;
            },
            function (error) {
                console.error(error);

                statusText.textContent =
                    "The microphone could not be started. Please check browser permissions.";
            }
        );
    } catch (error) {
        console.error(error);

        statusText.textContent =
            "The microphone could not be started.";
    }
});


stopButton.addEventListener("click", function () {
    if (mic) {
        mic.stop();
    }

    microphoneActive = false;
    volume = 0;
    smoothedVolume = 0;

    statusText.textContent = "Microphone stopped.";

    startButton.disabled = false;
    stopButton.disabled = true;
});


resetButton.addEventListener("click", function () {
    systemCreated = false;
    userHasChangedResult = false;

    volume = 0;
    smoothedVolume = 0;

    colour = "#00ffff";
    shape = "circle";
    movement = "slow";

    colourInput.value = colour;
    shapeInput.value = shape;
    movementInput.value = movement;

    systemText.textContent =
        "Waiting for a new sound...";

    userText.textContent =
        "No changes yet.";

    statusText.textContent = microphoneActive
        ? "Reset complete. Make a new sound."
        : "Reset complete. Start the microphone.";

    clearCanvas();
});


colourInput.addEventListener("input", function (event) {
    colour = event.target.value;
    userHasChangedResult = true;
    updateUserText();
});


shapeInput.addEventListener("change", function (event) {
    shape = event.target.value;
    userHasChangedResult = true;
    updateUserText();
});


movementInput.addEventListener("change", function (event) {
    movement = event.target.value;
    userHasChangedResult = true;
    updateUserText();
});


function setup() {
    const canvas = createCanvas(700, 350);
    canvas.parent("visual");

    stopButton.disabled = true;

    background(0);
    colorMode(HSB, 360, 100, 100, 100);
}


function draw() {
    background(0);

    if (!microphoneActive || !mic) {
        return;
    }

    volume = mic.getLevel();

    smoothedVolume =
        lerp(smoothedVolume, volume, 0.2);

    if (smoothedVolume < soundThreshold) {
        statusText.textContent =
            "Listening. No clear sound detected.";

        return;
    }

    statusText.textContent =
        "Sound intensity: " +
        smoothedVolume.toFixed(3);

    if (!systemCreated) {
        generateSystemInterpretation();
        systemCreated = true;
    }

    drawVisual();
}


function generateSystemInterpretation() {
    const randomHue =
        Math.floor(random(0, 360));

    const saturation =
        constrain(
            map(
                smoothedVolume,
                soundThreshold,
                0.25,
                25,
                100
            ),
            25,
            100
        );

    const brightness = 90;

    colour =
        hsbToHex(
            randomHue,
            saturation,
            brightness
        );

    if (smoothedVolume < 0.05) {
        shape = "circle";
        movement = "slow";
    } else if (smoothedVolume < 0.12) {
        shape = "particle";
        movement = "fast";
    } else {
        shape = "line";
        movement = "chaotic";
    }

    colourInput.value = colour;
    shapeInput.value = shape;
    movementInput.value = movement;

    systemText.innerHTML =
        "Detected sound intensity: " +
        smoothedVolume.toFixed(3) +
        "<br>" +
        "System colour: " +
        colour +
        "<br>" +
        "System shape: " +
        shape +
        "<br>" +
        "System movement: " +
        movement;

    userText.textContent =
        "The system has created an interpretation. You can now change it.";
}


function drawVisual() {
    const visualSize =
        constrain(
            map(
                smoothedVolume,
                soundThreshold,
                0.25,
                25,
                280
            ),
            25,
            280
        );

    const selectedColour =
        color(colour);

    stroke(selectedColour);
    fill(selectedColour);

    translate(width / 2, height / 2);

    let speed;

    if (movement === "fast") {
        speed = frameCount * 0.14;
    } else if (movement === "chaotic") {
        speed = frameCount * 0.24;
    } else {
        speed = frameCount * 0.035;
    }

    if (shape === "circle") {
        const x =
            sin(speed) * 100;

        const y =
            cos(speed) * 60;

        ellipse(
            x,
            y,
            visualSize,
            visualSize
        );
    }

    if (shape === "line") {
        strokeWeight(
            map(
                smoothedVolume,
                soundThreshold,
                0.25,
                2,
                10
            )
        );

        if (movement === "chaotic") {
            line(
                -visualSize,
                random(-100, 100),
                visualSize,
                random(-100, 100)
            );
        } else {
            line(
                -visualSize,
                sin(speed) * 80,
                visualSize,
                cos(speed) * 80
            );
        }
    }

    if (shape === "particle") {
        noStroke();

        const particleCount =
            Math.floor(
                constrain(
                    map(
                        smoothedVolume,
                        soundThreshold,
                        0.25,
                        10,
                        80
                    ),
                    10,
                    80
                )
            );

        for (
            let i = 0;
            i < particleCount;
            i++
        ) {
            let particleX;
            let particleY;

            if (movement === "slow") {
                particleX =
                    sin(speed + i) *
                    visualSize * 0.7;

                particleY =
                    cos(speed + i) *
                    visualSize * 0.5;
            } else if (movement === "fast") {
                particleX =
                    sin(speed * 2 + i) *
                    visualSize;

                particleY =
                    cos(speed * 2 + i) *
                    visualSize;
            } else {
                particleX =
                    random(-visualSize, visualSize);

                particleY =
                    random(-visualSize, visualSize);
            }

            ellipse(
                particleX,
                particleY,
                8,
                8
            );
        }
    }
}


function updateUserText() {
    if (!systemCreated) {
        userText.textContent =
            "Make a sound before modifying the interpretation.";

        return;
    }

    userText.innerHTML =
        "Your colour: " +
        colour +
        "<br>" +
        "Your shape: " +
        shape +
        "<br>" +
        "Your movement: " +
        movement;
}


function clearCanvas() {
    if (typeof background === "function") {
        background(0);
    }
}


function hsbToHex(hue, saturation, brightness) {
    saturation /= 100;
    brightness /= 100;

    const chroma =
        brightness * saturation;

    const hueSection =
        hue / 60;

    const secondComponent =
        chroma *
        (
            1 -
            Math.abs(
                hueSection % 2 - 1
            )
        );

    const matchValue =
        brightness - chroma;

    let red = 0;
    let green = 0;
    let blue = 0;

    if (hueSection >= 0 && hueSection < 1) {
        red = chroma;
        green = secondComponent;
    } else if (
        hueSection >= 1 &&
        hueSection < 2
    ) {
        red = secondComponent;
        green = chroma;
    } else if (
        hueSection >= 2 &&
        hueSection < 3
    ) {
        green = chroma;
        blue = secondComponent;
    } else if (
        hueSection >= 3 &&
        hueSection < 4
    ) {
        green = secondComponent;
        blue = chroma;
    } else if (
        hueSection >= 4 &&
        hueSection < 5
    ) {
        red = secondComponent;
        blue = chroma;
    } else {
        red = chroma;
        blue = secondComponent;
    }

    const redValue =
        Math.round(
            (red + matchValue) * 255
        );

    const greenValue =
        Math.round(
            (green + matchValue) * 255
        );

    const blueValue =
        Math.round(
            (blue + matchValue) * 255
        );

    return (
        "#" +
        redValue.toString(16).padStart(2, "0") +
        greenValue.toString(16).padStart(2, "0") +
        blueValue.toString(16).padStart(2, "0")
    );
}