const form = document.querySelector("#age-form");
const inputs = {
  day: document.querySelector("#day"),
  month: document.querySelector("#month"),
  year: document.querySelector("#year"),
};
const results = {
  years: document.querySelector("#years"),
  months: document.querySelector("#months"),
  days: document.querySelector("#days"),
};

function setError(name, message) {
  const input = inputs[name];
  const field = input.closest(".field");
  field.classList.toggle("has-error", Boolean(message));
  input.setAttribute("aria-invalid", String(Boolean(message)));
  document.querySelector(`#${name}-error`).textContent = message;
}

function daysInMonth(year, month) {
  const date = new Date(0);
  date.setFullYear(year, month, 0);
  return date.getDate();
}

function getAge(birthDate, today) {
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();

  if (days < 0) {
    months -= 1;
    const previousMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += previousMonth.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

function animateNumber(element, target) {
  const duration = 450;
  const startTime = performance.now();

  function frame(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    element.textContent = String(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const day = Number(inputs.day.value);
  const month = Number(inputs.month.value);
  const year = Number(inputs.year.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let valid = true;

  for (const name of Object.keys(inputs)) setError(name, "");

  for (const [name, value] of Object.entries({ day, month, year })) {
    if (!inputs[name].value.trim()) {
      setError(name, "This field is required");
      valid = false;
    } else if (!Number.isInteger(value)) {
      setError(name, "Must be a whole number");
      valid = false;
    }
  }

  if (!valid) return;

  if (month < 1 || month > 12) {
    setError("month", "Must be a valid month");
    valid = false;
  }
  if (day < 1 || day > 31) {
    setError("day", "Must be a valid day");
    valid = false;
  }
  if (year < 1 || year > today.getFullYear()) {
    setError("year", "Must be in the past");
    valid = false;
  }

  if (!valid) return;

  const lastDay = daysInMonth(year, month);
  if (day > lastDay) {
    setError("day", "Must be a valid date");
    valid = false;
  }

  if (!valid) return;

  const birthDate = new Date(0);
  birthDate.setFullYear(year, month - 1, day);
  birthDate.setHours(0, 0, 0, 0);
  if (birthDate > today) {
    setError("year", "Date must be in the past");
    valid = false;
  }

  if (!valid) return;

  const age = getAge(birthDate, today);
  for (const [unit, value] of Object.entries(age)) animateNumber(results[unit], value);
});

for (const input of Object.values(inputs)) {
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") {
      setError(input.name, "");
    }
  });
}
