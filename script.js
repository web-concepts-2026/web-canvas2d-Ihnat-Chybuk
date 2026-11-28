const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });

const drawBtn = document.getElementById("drawBtn");
const eraseBtn = document.getElementById("eraseBtn");
const stampBtn = document.getElementById("stampBtn");
const undoBtn = document.getElementById("undoBtn");
const clearBtn = document.getElementById("clearBtn");
const sizeInput = document.getElementById("sizeInput");
const colorInput = document.getElementById("colorInput");
const stampSelect = document.getElementById("stampSelect");

let mode = "draw";
let isDrawing = false;
let history = [];

function setMode(newMode) {
    mode = newMode;
    drawBtn.classList.toggle("active", mode === "draw");
    eraseBtn.classList.toggle("active", mode === "erase");
    stampBtn.classList.toggle("active", mode === "stamp");
}

function saveState() {
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (history.length > 50) {
        history.shift();
    }
}

function undo() {
    if (history.length > 0) {
        ctx.putImageData(history.pop(), 0, 0);
    }
}

function clearCanvas() {
    saveState();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function placeStamp(x, y) {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = colorInput.value;
    ctx.font = sizeInput.value * 4 + "px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(stampSelect.value, x, y);
}

function startDrawing(e) {
    saveState();

    if (mode === "stamp") {
        placeStamp(e.offsetX, e.offsetY);
        return;
    }

    isDrawing = true;
    ctx.lineWidth = sizeInput.value;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = colorInput.value;
    ctx.globalCompositeOperation = mode === "erase" ? "destination-out" : "source-over";

    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
}

function draw(e) {
    if (!isDrawing) {
        return;
    }
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
}

function stopDrawing() {
    isDrawing = false;
}

function handleKeys(e) {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") {
        return;
    }

    const key = e.key.toLowerCase();

    if ((e.ctrlKey || e.metaKey) && key === "z") {
        e.preventDefault();
        undo();
        return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
    }

    if (key === "d") setMode("draw");
    if (key === "e") setMode("erase");
    if (key === "s") setMode("stamp");
    if (key === "c") clearCanvas();
}

drawBtn.addEventListener("click", () => setMode("draw"));
eraseBtn.addEventListener("click", () => setMode("erase"));
stampBtn.addEventListener("click", () => setMode("stamp"));
undoBtn.addEventListener("click", undo);
clearBtn.addEventListener("click", clearCanvas);

canvas.addEventListener("mousedown", startDrawing);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stopDrawing);
canvas.addEventListener("mouseleave", stopDrawing);

document.addEventListener("keydown", handleKeys);
