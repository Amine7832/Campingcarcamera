const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const stopAlert = document.getElementById('stop-alert');
const statusText = document.getElementById('status');

let autoThreshold = 0;
let frameCount = 0;

// Accès caméra
navigator.mediaDevices.getUserMedia({ 
    video: { width: 1280, height: 720, facingMode: "environment" } 
})
.then(stream => { 
    video.srcObject = stream;
    video.onloadedmetadata = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
    };
})
.catch(err => statusText.innerText = "Caméra bloquée (Vérifiez HTTPS)");

function drawGuidelines() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const lineXLeft = w * 0.25;
    const lineXRight = w * 0.75;
    ctx.lineWidth = 10;

    [lineXLeft, lineXRight].forEach(x => {
        ctx.strokeStyle = "#ff0000"; // Rouge
        ctx.beginPath(); ctx.moveTo(x, h * 0.95); ctx.lineTo(x, h * 0.75); ctx.stroke();
        ctx.strokeStyle = "#ffff00"; // Jaune
        ctx.beginPath(); ctx.moveTo(x, h * 0.75); ctx.lineTo(x, h * 0.55); ctx.stroke();
        ctx.strokeStyle = "#00ff00"; // Vert
        ctx.beginPath(); ctx.moveTo(x, h * 0.55); ctx.lineTo(x, h * 0.3); ctx.stroke();
    });
}

function analyze() {
    drawGuidelines();
    const offCanvas = document.createElement('canvas');
    offCanvas.width = 50; offCanvas.height = 50;
    const offCtx = offCanvas.getContext('2d');
    offCtx.drawImage(video, 0, 0, 50, 50);
    const pixels = offCtx.getImageData(0, 0, 50, 50).data;
    
    let currentDensity = 0;
    for (let i = 0; i < pixels.length; i += 4) {
        if ((pixels[i] + pixels[i+1] + pixels[i+2]) / 3 > 100) currentDensity++;
    }

    if (frameCount < 60) {
        autoThreshold = Math.max(autoThreshold, currentDensity * 1.3);
        frameCount++;
        statusText.innerText = "Calibration...";
    } else {
        statusText.innerText = "Radar Actif";
        stopAlert.style.display = (currentDensity > autoThreshold) ? "flex" : "none";
    }
    requestAnimationFrame(analyze);
}

video.onplay = () => { analyze(); };