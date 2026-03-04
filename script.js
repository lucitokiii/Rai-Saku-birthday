document.addEventListener("DOMContentLoaded", function () {
  const cake = document.querySelector(".cake");
  const candleCountDisplay = document.getElementById("candleCount");
  let candles = [];
  let audioContext;
  let analyser;
  let microphone;

  // Sounds
  const hbdAudio = new Audio('hbd.mp3');         // HBD music
  const greetingAudio = new Audio('greeting.mp3'); // Your personal greeting
  let hbdStarted = false; // Play HBD only once

  // Update candle count display
  function updateCandleCount() {
    const activeCandles = candles.filter(c => !c.classList.contains("out")).length;
    candleCountDisplay.textContent = activeCandles;
  }

  // Add a candle
  function addCandle(left, top) {
    const candle = document.createElement("div");
    candle.className = "candle";
    candle.style.left = left + "px";
    candle.style.top = top + "px";

    const flame = document.createElement("div");
    flame.className = "flame";
    candle.appendChild(flame);

    cake.appendChild(candle);
    candles.push(candle);
    updateCandleCount();
  }

  // Cake click: add candle + play HBD first time
  cake.addEventListener("click", function (event) {
    const rect = cake.getBoundingClientRect();
    const left = event.clientX - rect.left;
    const top = event.clientY - rect.top;

    addCandle(left, top);

    if (!hbdStarted) {
      hbdAudio.play().catch(e => console.log("HBD play blocked:", e));
      hbdStarted = true;
    }
  });

  // Check if user is blowing into mic
  function isBlowing() {
    if (!analyser) return false;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
    const average = sum / bufferLength;

    return average > 40; // adjust sensitivity
  }

  // Blow out candles
  function blowOutCandles() {
    if (candles.length === 0) return;

    if (isBlowing()) {
      let anyBlown = false;
      candles.forEach(candle => {
        if (!candle.classList.contains("out")) {
          candle.classList.add("out");
          anyBlown = true;
        }
      });

      if (anyBlown) updateCandleCount();

      // All candles blown? stop HBD, trigger confetti + play greeting
      if (candles.every(c => c.classList.contains("out"))) {
        // Stop HBD
        hbdAudio.pause();
        hbdAudio.currentTime = 0;

        setTimeout(() => {
          triggerConfetti();
          endlessConfetti();
          greetingAudio.play().catch(e => console.log("Greeting play blocked:", e));
        }, 200);
      }
    }
  }

  // Setup mic audio
  if (navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        microphone = audioContext.createMediaStreamSource(stream);
        microphone.connect(analyser);
        analyser.fftSize = 256;

        setInterval(blowOutCandles, 200);
      })
      .catch(err => console.log("Mic access failed:", err));
  } else {
    console.log("getUserMedia not supported on this browser");
  }

  // Confetti
  function triggerConfetti() {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }

  function endlessConfetti() {
  let count = 0;
  const maxBursts = 5; // how many times it repeats

  const interval = setInterval(() => {
    confetti({
      particleCount: 40, // reduced from 200
      spread: 80,
      origin: { y: 0.6 }
    });

    count++;

    if (count >= maxBursts) {
      clearInterval(interval); // stop after 5 bursts
    }

  }, 600); // faster but lighter
}
});