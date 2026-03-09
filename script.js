// DOM Elements
const profileForm = document.getElementById('profile-form');
const intakeForm = document.getElementById('intake-form');
const exerciseForm = document.getElementById('exercise-form');
const tdeeResult = document.getElementById('tdee-result');
const intakeList = document.getElementById('intake-list');
const exerciseList = document.getElementById('exercise-list');
const totalIntakeDisplay = document.getElementById('total-intake');
const totalBurnedDisplay = document.getElementById('total-burned');
const deficitDisplay = document.getElementById('deficit');

let profile = {}; // {age, weight, height, gender, activity, tdee}
let intakes = []; // [{id, name, calories}]
let exercises = []; // [{id, name, calories}]
let deficitChart;

// Load data on page load
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  initChart();
  updateTotals();
});

// Profile Form: Calculate BMR/TDEE
profileForm.addEventListener('submit', e => {
  e.preventDefault();
  const age = parseInt(document.getElementById('age').value);
  const weight = parseFloat(document.getElementById('weight').value);
  const height = parseFloat(document.getElementById('height').value);
  const gender = document.getElementById('gender').value;
  const activity = parseFloat(document.getElementById('activity').value);

  // BMR Formula (Harris-Benedict)
  let bmr;
  if (gender === 'male') {
    bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
  } else {
    bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
  }

  // TDEE = BMR * activity multiplier
  const tdee = Math.round(bmr * activity);

  profile = { age, weight, height, gender, activity, tdee };
  tdeeResult.innerHTML = `<p>Your TDEE: ${tdee} calories/day. Aim for 500-1000 below for deficit.</p>`;
  saveData();
  updateTotals();
});

// Intake Form
intakeForm.addEventListener('submit', e => {
  e.preventDefault();
  addLog(intakes, intakeList, document.getElementById('food-name').value, parseInt(document.getElementById('intake-calories').value), 'intake');
  intakeForm.reset();
});

// Exercise Form
exerciseForm.addEventListener('submit', e => {
  e.preventDefault();
  addLog(exercises, exerciseList, document.getElementById('exercise-name').value, parseInt(document.getElementById('burned-calories').value), 'exercise');
  exerciseForm.reset();
});

// Add Log Function
function addLog(array, list, name, calories, type) {
  if (!name || isNaN(calories) || calories <= 0) return alert('Invalid input');
  const item = { id: Date.now(), name, calories };
  array.push(item);
  const li = document.createElement('li');
  li.innerHTML = `${name}: ${calories} cal <button onclick="deleteLog('${type}', ${item.id})">×</button>`;
  list.appendChild(li);
  updateTotals();
  saveData();
  updateChart();
}

// Delete Log
function deleteLog(type, id) {
  if (type === 'intake') {
    intakes = intakes.filter(i => i.id !== id);
    intakeList.querySelector(`li:has(button[onclick*="deleteLog('${type}', ${id})"])`).remove();
  } else {
    exercises = exercises.filter(e => e.id !== id);
    exerciseList.querySelector(`li:has(button[onclick*="deleteLog('${type}', ${id})"])`).remove();
  }
  updateTotals();
  saveData();
  updateChart();
}

// Update Totals and Deficit
function updateTotals() {
  const totalIntake = intakes.reduce((sum, i) => sum + i.calories, 0);
  const totalBurned = exercises.reduce((sum, e) => sum + e.calories, 0);
  const deficit = (profile.tdee || 0) - totalIntake + totalBurned; // Adjust for extra burn
  totalIntakeDisplay.textContent = totalIntake;
  totalBurnedDisplay.textContent = totalBurned;
  deficitDisplay.textContent = deficit > 0 ? deficit + ' (Surplus - adjust down)' : Math.abs(deficit) + ' (Deficit - good for loss)';
}

// Chart Initialization
function initChart() {
  const ctx = document.getElementById('deficitChart').getContext('2d');
  deficitChart = new Chart(ctx, {
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Daily Deficit', data: [] }] },
    options: { scales: { y: { beginAtZero: true } } }
  });
}

// Update Chart (simplified; add dates for real tracking)
function updateChart() {
  // For demo: Show intake vs burned
  deficitChart.data.labels = ['Intake', 'Burned (Exercise)'];
  deficitChart.data.datasets[0].data = [
    intakes.reduce((sum, i) => sum + i.calories, 0),
    exercises.reduce((sum, e) => sum + e.calories, 0)
  ];
  deficitChart.update();
}

// LocalStorage
function loadData() {
  const storedProfile = localStorage.getItem('profile');
  const storedIntakes = localStorage.getItem('intakes');
  const storedExercises = localStorage.getItem('exercises');
  if (storedProfile) profile = JSON.parse(storedProfile);
  if (storedIntakes) {
    intakes = JSON.parse(storedIntakes);
    intakes.forEach(i => addLog(intakes, intakeList, i.name, i.calories, 'intake')); // Re-display without pushing again
  }
  if (storedExercises) {
    exercises = JSON.parse(storedExercises);
    exercises.forEach(e => addLog(exercises, exerciseList, e.name, e.calories, 'exercise'));
  }
  if (profile.tdee) tdeeResult.innerHTML = `<p>Your TDEE: ${profile.tdee} calories/day.</p>`;
}

function saveData() {
  localStorage.setItem('profile', JSON.stringify(profile));
  localStorage.setItem('intakes', JSON.stringify(intakes));
  localStorage.setItem('exercises', JSON.stringify(exercises));
}