const HOURLY_QUOTES = [
  "Yeni bir saat başladıysa, yeni bir başlangıç da mümkündür.",
  "Küçük bir adım bile seni hareketsizlikten çıkarır.",
  "Disiplin, motivasyon gelmediğinde de seni yolda tutar.",
  "Bugün attığın emek, yarının rahatlığıdır.",
  "Zor gelen şeyler çoğu zaman seni büyüten şeylerdir.",
  "Bir işi bitirmek, başlamaktan daha güçlü bir histir.",
  "Sabırlı kal, gelişim sessiz çalışır.",
  "Kendinle yarışıyorsan zaten doğru yoldasın.",
  "Odaklandığın şey büyür; odağını hedefe çevir.",
  "Bir saatini iyi kullanmak, tüm günü değiştirir.",
  "Hızlı olmak güzel, ama istikrarlı olmak daha güçlüdür.",
  "Yorulman başarısız olduğun anlamına gelmez.",
  "Bugünkü çaban yarının özgüvenini inşa eder.",
  "Mükemmel olmayı değil, devam etmeyi seç.",
  "Zihin karışınca, küçük bir görev seç ve bitir.",
  "Her tamamlanan iş, motivasyonu biraz daha yükseltir.",
  "Zorlandığın yerde bırakma; ritmini biraz değiştir.",
  "Kendine verdiğin sözleri tutmak özgüveni büyütür.",
  "Başlamak için istek bekleme; istek çoğu zaman başladıktan sonra gelir.",
  "Şu an yaptığın şey, hedefinle arandaki mesafeyi azaltıyor.",
  "Kısa mola ver, sonra yeniden güçlenerek dön.",
  "Tek gereken şey bazen sadece bir kere daha denemektir.",
  "Günün sonuna gururla bakmak istiyorsan şimdi devam et.",
  "Her saat yeni bir şans; bu saati senin saatin yap."
];

const currentTimeElement = document.getElementById("current-time");
const currentDateElement = document.getElementById("current-date");
const quoteHourElement = document.getElementById("quote-hour");
const hourlyQuoteElement = document.getElementById("hourly-quote");
const quoteNoteElement = document.getElementById("quote-note");
const randomQuoteButton = document.getElementById("random-quote-button");
const stopwatchForm = document.getElementById("stopwatch-form");
const stopwatchNameInput = document.getElementById("stopwatch-name");
const stopwatchList = document.getElementById("stopwatch-list");
const stopwatchTemplate = document.getElementById("stopwatch-template");

const stopwatches = new Map();
let stopwatchId = 0;
let activeQuoteIndex = null;
let lastAutoHour = null;

function pad(value) {
  return String(value).padStart(2, "0");
}

function formatStopwatch(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function applyQuote(index, label, note) {
  activeQuoteIndex = index;
  quoteHourElement.textContent = label;
  hourlyQuoteElement.textContent = HOURLY_QUOTES[index];
  quoteNoteElement.textContent = note;
}

function updateClock() {
  const now = new Date();
  const hour = now.getHours();
  currentTimeElement.textContent = `${pad(hour)}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  currentDateElement.textContent = now.toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (lastAutoHour !== hour) {
    lastAutoHour = hour;
    applyQuote(
      hour,
      `${pad(hour)}:00 sözü`,
      `Bu söz saat ${pad(hour)}:00 ile ${pad((hour + 1) % 24)}:00 arasında seninle kalır.`
    );
  }
}

function showRandomQuote() {
  let randomIndex = Math.floor(Math.random() * HOURLY_QUOTES.length);

  if (HOURLY_QUOTES.length > 1) {
    while (randomIndex === activeQuoteIndex) {
      randomIndex = Math.floor(Math.random() * HOURLY_QUOTES.length);
    }
  }

  applyQuote(
    randomIndex,
    "Rastgele motivasyon sözü",
    "İstersen tekrar yenileyip başka bir söz daha görebilirsin."
  );
}

function createStopwatchCard(name) {
  stopwatchId += 1;
  const id = `stopwatch-${stopwatchId}`;
  const fragment = stopwatchTemplate.content.cloneNode(true);
  const card = fragment.querySelector(".stopwatch-card");
  const title = fragment.querySelector(".stopwatch-title");
  const display = fragment.querySelector(".stopwatch-display");
  const startButton = fragment.querySelector(".start-button");
  const pauseButton = fragment.querySelector(".pause-button");
  const resetButton = fragment.querySelector(".reset-button");
  const deleteButton = fragment.querySelector(".delete-button");

  title.textContent = name;
  card.dataset.id = id;

  const state = {
    elapsed: 0,
    startedAt: null,
    intervalId: null,
    display,
  };

  function render() {
    const elapsed = state.startedAt ? state.elapsed + (Date.now() - state.startedAt) : state.elapsed;
    display.textContent = formatStopwatch(elapsed);
  }

  function start() {
    if (state.intervalId) {
      return;
    }

    state.startedAt = Date.now();
    state.intervalId = window.setInterval(render, 250);
    render();
  }

  function pause() {
    if (!state.intervalId) {
      return;
    }

    state.elapsed += Date.now() - state.startedAt;
    state.startedAt = null;
    clearInterval(state.intervalId);
    state.intervalId = null;
    render();
  }

  function reset() {
    state.elapsed = 0;
    state.startedAt = state.intervalId ? Date.now() : null;
    render();
  }

  function remove() {
    if (state.intervalId) {
      clearInterval(state.intervalId);
    }

    stopwatches.delete(id);
    card.remove();
  }

  startButton.addEventListener("click", start);
  pauseButton.addEventListener("click", pause);
  resetButton.addEventListener("click", reset);
  deleteButton.addEventListener("click", remove);

  stopwatches.set(id, state);
  stopwatchList.prepend(card);
  render();
}

stopwatchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = stopwatchNameInput.value.trim() || `Kronometre ${stopwatchId + 1}`;
  createStopwatchCard(name);
  stopwatchNameInput.value = "";
  stopwatchNameInput.focus();
});

randomQuoteButton.addEventListener("click", showRandomQuote);

createStopwatchCard("Günün odak saati");
updateClock();
window.setInterval(updateClock, 1000);
