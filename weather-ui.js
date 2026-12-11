"use strict";

const minute = document.getElementById("minute");
const profile = document.getElementById("profile");
const canvas = document.getElementById("argon-chart");

function drawPlot(selected, elapsed) {
  const width = canvas.clientWidth;
  const height = 190;
  const density = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * density);
  canvas.height = height * density;
  const ctx = canvas.getContext("2d");
  ctx.scale(density, density);
  const x = t => 37 + (width - 51) * t / 120;
  const y = gas => height - 31 - (height - 46) * gas / 1e14;
  ctx.font = "12px system-ui";
  ctx.fillStyle = "#b9c9c4";
  for (const tick of [0, 0.5, 1]) {
    const top = y(tick * 1e14);
    ctx.strokeStyle = "#384746";
    ctx.beginPath();
    ctx.moveTo(x(0), top);
    ctx.lineTo(x(120), top);
    ctx.stroke();
    ctx.fillText(String(tick), 7, top + 4);
  }
  ctx.textAlign = "center";
  for (const t of [0, 30, 60, 90, 120]) ctx.fillText(String(t), x(t), height - 11);
  for (const name of ["warm", "cold"]) {
    ctx.beginPath();
    ctx.strokeStyle = name === "warm" ? "#a4e7d2" : "#f2bf75";
    ctx.setLineDash(name === "cold" ? [5, 4] : []);
    ctx.lineWidth = name === selected ? 3 : 1.5;
    moonWeatherDemo[name].forEach((row, t) => {
      if (t === 0) ctx.moveTo(x(t), y(row[1]));
      else ctx.lineTo(x(t), y(row[1]));
    });
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#f4f8f6";
  ctx.beginPath();
  ctx.moveTo(x(elapsed), y(1e14));
  ctx.lineTo(x(elapsed), y(0));
  ctx.stroke();
}

function showWeather() {
  const t = Number(minute.value);
  const selected = profile.value;
  const [temperature, gas] = moonWeatherDemo[selected][t];
  const values = {
    elapsed: t + " min",
    "soil-temp": temperature.toFixed(1) + " K",
    "gas-column": gas.toExponential(2) + " atoms/m²",
    "aloft-grains": moonWeatherDemo.airborne[t].toFixed(2) + " grains/m²",
    "orbit-phase": moonWeatherDemo.phase[t].toFixed(1) + "°"
  };
  for (const [id, value] of Object.entries(values)) document.getElementById(id).textContent = value;
  drawPlot(selected, t);
}

minute.addEventListener("input", showWeather);
profile.addEventListener("change", showWeather);
window.addEventListener("resize", showWeather);
showWeather();
