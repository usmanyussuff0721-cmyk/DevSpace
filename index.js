const themeBtn = document.getElementById("theme-btn");
const savedTheme = localStorage.getItem("theme");
const addWdg = document.getElementById("add-wdg");
const widgets = document.querySelectorAll("section.widget");
const addTask = document.getElementById("add-task");

if (savedTheme) {
  document.body.classList.add(savedTheme);
}
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  if (document.body.classList.contains("dark-theme")) {
    themeBtn.textContent = "🌞";
  } else {
    themeBtn.textContent = "🌙";
  }
  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark-theme") ? "dark-theme" : "",
  );
});

function updateAddButtons() {
  addWdg.innerHTML = "";

  const label = document.createElement("span");
  label.className = "add-wdg-label";
  label.textContent = "Hidden widgets:";
  addWdg.appendChild(label);

  let hiddenCount = 0;
  widgets.forEach((widget) => {
    if (widget.style.display === "none") {
      hiddenCount += 1;
      const title =
        widget.querySelector(".widget-header h2")?.textContent || widget.id;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "add-widget-btn";
      button.textContent = `Add ${title}`;
      button.dataset.target = widget.id;
      button.addEventListener("click", () => {
        showWidget(widget.id);
      });
      addWdg.appendChild(button);
    }
  });

  if (!hiddenCount) {
    const placeholder = document.createElement("span");
    placeholder.className = "add-wdg-placeholder";
    placeholder.textContent = "No hidden widgets.";
    addWdg.appendChild(placeholder);
  }

  addWdg.style.display = "flex";
}

function hideWidget(widget) {
  widget.style.display = "none";
  updateAddButtons();
}

function showWidget(widgetId) {
  const widget = document.getElementById(widgetId);
  if (!widget) return;
  widget.style.display = "flex";
  updateAddButtons();
}

widgets.forEach((widget) => {
  const closeBtn = widget.querySelector(".close-widget");
  if (!closeBtn) return;
  closeBtn.addEventListener("click", () => {
    hideWidget(widget);
  });
});

updateAddButtons();

const taskInput = document.getElementById("task-input");
const todoList = document.getElementById("todo-list");
const todoListStorageKey = "todoList";

function createTaskItem(taskText) {
  const listItem = document.createElement("li");
  const startWrapper = document.createElement("div");
  startWrapper.className = "task-item__start";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.setAttribute("aria-label", `Mark ${taskText} complete`);

  const taskName = document.createElement("span");
  taskName.className = "task-item__name";
  taskName.textContent = taskText;

  const deleteButton = document.createElement("button");
  deleteButton.className = "task-delete";
  deleteButton.type = "button";
  deleteButton.setAttribute("aria-label", `Delete ${taskText}`);
  deleteButton.innerHTML =
    '<span class="material-symbols-outlined" aria-hidden="true">delete</span>';
  deleteButton.addEventListener("click", () => {
    listItem.remove();
    saveTasks();
  });

  startWrapper.appendChild(checkbox);
  startWrapper.appendChild(taskName);
  listItem.appendChild(startWrapper);
  listItem.appendChild(deleteButton);

  return listItem;
}

function saveTasks() {
  const tasks = Array.from(todoList.querySelectorAll(".task-item__name")).map(
    (task) => task.textContent.trim(),
  );
  localStorage.setItem(todoListStorageKey, JSON.stringify(tasks));
}

function renderTasks() {
  todoList.innerHTML = "";
  const savedTasks = JSON.parse(
    localStorage.getItem(todoListStorageKey) || "[]",
  );

  savedTasks.forEach((task) => {
    todoList.appendChild(createTaskItem(task));
  });
}

addTask.addEventListener("click", function () {
  const taskText = taskInput.value.trim();
  if (!taskText) return;

  const listItem = createTaskItem(taskText);
  todoList.appendChild(listItem);

  taskInput.value = "";
  taskInput.focus();
  saveTasks();
});

renderTasks();

//weather widget
const API_KEY = "485db118e27c4adbaf1225617263107";
const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");
const cityInput = document.getElementById("city-input");
const errorMsg = document.getElementById("error-msg");
const currentWeather = document.getElementById("current-weather");

function showWeatherError(message) {
  errorMsg.textContent = message;
  errorMsg.hidden = false;
  currentWeather.hidden = true;
}

async function fetchWeather(query) {
  try {
    const res = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(query)}&days=3`,
    );

    if (!res.ok) {
      throw new Error("Weather request failed");
    }

    const data = await res.json();
    document.getElementById("city-name").textContent =
      `${data.location.name}, ${data.location.region}`;
    document.getElementById("temperature").textContent =
      `${data.current.temp_c} °C`;
    document.getElementById("condition").textContent =
      data.current.condition.text;
    document.getElementById("wind").textContent =
      `Wind: ${data.current.wind_kph} km/h`;
    currentWeather.hidden = false;
    errorMsg.hidden = true;
  } catch {
    showWeatherError("City not found!");
  }
}

searchBtn.addEventListener("click", async () => {
  const city = cityInput.value.trim();
  if (!city) {
    showWeatherError("Please enter a city name.");
    return;
  }

  await fetchWeather(city);
});

locationBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showWeatherError("Geolocation is not supported by this browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const coords = `${position.coords.latitude},${position.coords.longitude}`;
      await fetchWeather(coords);
    },
    () => {
      showWeatherError("Location access was denied.");
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    },
  );
});

//Coding Tip of the Day
const tipErrorMsg = document.getElementById("tip-error-msg");
const tipTitle = document.getElementById("tip-title");
const tipAuthor = document.getElementById("tip-author");
const tipSummary = document.getElementById("tip-summary");
const tipReadMore = document.getElementById("tip-read-more");
const tags = ["codingtips", "javascript", "python", "webdev", "react", "css"];
const tipStorageKey = "daily-tip-cache";
let cachedLesson = null;
let cachedDate = null;

async function loadTip() {
  try {
    const today = new Date().toDateString();
    const storedTip = JSON.parse(localStorage.getItem(tipStorageKey) || "null");

    if (storedTip && storedTip.date === today) {
      cachedLesson = storedTip.lesson;
      cachedDate = storedTip.date;
      tipTitle.textContent = cachedLesson.title;
      tipAuthor.textContent = `By ${cachedLesson.user?.name || "Unknown author"}`;
      tipSummary.textContent =
        cachedLesson.description || "No description available.";
      tipReadMore.innerHTML = `<a href="${cachedLesson.url}" target="_blank" rel="noreferrer">Read more</a>`;
      tipErrorMsg.hidden = true;
      return cachedLesson;
    }

    const daysOfWeek = new Date().getDay();
    const tag = tags[daysOfWeek % tags.length];

    const response = await fetch(`https://dev.to/api/articles?tag=${tag}`);

    if (!response.ok) {
      throw new Error("Failed to fetch tip");
    }

    const data = await response.json();
    const lesson = data[0];

    if (!lesson) {
      throw new Error("No tip found");
    }

    cachedLesson = lesson;
    cachedDate = today;

    localStorage.setItem(
      tipStorageKey,
      JSON.stringify({
        date: cachedDate,
        lesson: cachedLesson,
      }),
    );

    tipTitle.textContent = lesson.title;
    tipAuthor.textContent = `By ${lesson.user?.name || "Unknown author"}`;
    tipSummary.textContent = lesson.description || "No description available.";
    tipReadMore.innerHTML = `<a href="${lesson.url}" target="_blank" rel="noreferrer">Read more</a>`;
    tipErrorMsg.hidden = true;
  } catch (error) {
    tipErrorMsg.textContent = "Could not load the coding tip right now.";
    tipErrorMsg.hidden = false;
    tipTitle.textContent = "Tip or advice goes here...";
  }
}

loadTip();

async function getDailyQuote() {
  const quoteErrorMsg = document.getElementById("quote-error-msg");
  const quoteText = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");
  const quoteDateElem = document.getElementById("quote-date");

  try {
    const today = new Date().toDateString();
    const storedQuote = JSON.parse(
      localStorage.getItem("daily-quote-cache") || "null",
    );

    if (storedQuote && storedQuote.date === today) {
      quoteText.textContent = storedQuote.quote;
      quoteAuthor.textContent = `— ${storedQuote.author}`;
      quoteDateElem.textContent = `Date: ${storedQuote.date}`;
      quoteErrorMsg.hidden = true;
      return;
    }

    const response = await fetch("https://dummyjson.com/quotes/random");
    if (!response.ok) {
      throw new Error("Failed to fetch quote");
    }
    const data = await response.json();
    const quote = data.quote;
    const author = data.author;
    const quoteDate = data.date || today;
    console.log(quote);

    localStorage.setItem(
      "daily-quote-cache",
      JSON.stringify({
        date: today,
        quote,
        author,
      }),
    );

    quoteText.textContent = quote;
    quoteAuthor.textContent = `— ${author}`;
    quoteDateElem.textContent = `Date: ${quoteDate}`;
    quoteErrorMsg.hidden = true;
  } catch (error) {
    quoteErrorMsg.textContent = "Could not load the daily quote right now.";
    quoteErrorMsg.hidden = false;
    quoteText.textContent = "Quote goes here...";
    quoteAuthor.textContent = "";
  }
}

getDailyQuote();

const display = document.getElementById("display");

function appendValue(value) {
  if (display.value === "Error") display.value = "";
  display.value += value;
}

function clearDisplay() {
  display.value = "";
}

function deleteLast() {
  if (display.value === "Error") {
    display.value = "";
  } else {
    display.value = display.value.slice(0, -1);
  }
}

function calculate() {
  try {
    // Evaluate only valid math characters
    if (/^[0-9+\-*/.() ]+$/.test(display.value)) {
      const result = Function('"use strict";return (' + display.value + ")")();
      display.value = Number.isFinite(result) ? result : "Error";
    } else {
      display.value = "Error";
    }
  } catch {
    display.value = "Error";
  }
}

//"https://quotes.rest/qod?category=inspire"

const title = document.getElementById("jokeTitle");
const jokes = document.getElementById("jokes");
const btn = document.getElementById("jokeBtn");

async function getJokes() {
  try {
    const joke = await fetch("https://v2.jokeapi.dev/joke/Any");
    const data = await joke.json();
    title.textContent = `JOKE #${data.id}`;
    jokes.innerHTML = `${data.setup} <br> — <br> <span class="delivery">${data.delivery}</span>`;
  } catch (error) {
    jokes.textContent = `Error: ${error.message || "Something went wrong! Try again later."}`;
  }
}

btn.addEventListener("click", getJokes);
getJokes();
