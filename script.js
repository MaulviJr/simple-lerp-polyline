const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let polylines = [];
let currentPolyline = null;
let mode = "NONE";
let selectedPoint = null;
let shapeA = null;
let shapeB = null;
let t = 0;

document.getElementById("slider").addEventListener("input", (e) => {
  t = parseFloat(e.target.value);
  draw();
});

document.addEventListener("keydown", (e) => {
  if (e.key === 'b') {
    mode = "BEGIN";
    currentPolyline = [];
    polylines.push(currentPolyline);
  }
  else if (e.key === 'm') mode = "MOVE";
  else if (e.key === 'd') mode = "DELETE";
  else if (e.key === 'r') draw();

  document.getElementById("mode").innerText = "Mode: " + mode;
});

canvas.addEventListener("click", (e) => {
  const pos = getMousePos(e);

  if (mode === "BEGIN") {
    currentPolyline.push(pos);
    draw();
  }
  else if (mode === "DELETE") {
    deletePoint(pos);
    draw();
  }
});

canvas.addEventListener("mousedown", (e) => {
  if (mode === "MOVE") {
    const pos = getMousePos(e);
    selectedPoint = findNearestPoint(pos);
  }
});

canvas.addEventListener("mousemove", (e) => {
  if (mode === "MOVE" && selectedPoint) {
    const pos = getMousePos(e);
    selectedPoint.x = pos.x;
    selectedPoint.y = pos.y;
    draw();
  }
});

canvas.addEventListener("mouseup", () => {
  selectedPoint = null;
});

function getMousePos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  shapeA = polylines[0] || null;
  shapeB = polylines[1] || null;

  ctx.strokeStyle = "black";
  polylines.forEach(drawPolyline);

  if (shapeA && shapeB) {
    const interpolated = lerpShapes(shapeA, shapeB, t);

    ctx.strokeStyle = "red";
    drawPolyline(interpolated);
  }
}

function drawPolyline(poly) {
  if (!poly || poly.length === 0) return;

  ctx.beginPath();
  ctx.moveTo(poly[0].x, poly[0].y);

  for (let i = 1; i < poly.length; i++) {
    const p = poly[i];
    ctx.lineTo(p.x, p.y);
  }

  ctx.stroke();

  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
}

function lerpShapes(a, b, tVal) {
  const len = Math.min(a.length, b.length);
  const result = [];

  for (let i = 0; i < len; i++) {
    result.push({
      x: a[i].x * (1 - tVal) + b[i].x * tVal,
      y: a[i].y * (1 - tVal) + b[i].y * tVal
    });
  }

  return result;
}

function findNearestPoint(pos) {
  let minDist = Infinity;
  let nearest = null;

  polylines.forEach(poly => {
    poly.forEach(p => {
      let dist = Math.hypot(p.x - pos.x, p.y - pos.y);
      if (dist < minDist) {
        minDist = dist;
        nearest = p;
      }
    });
  });

  return nearest;
}

function deletePoint(pos) {
  let nearest = findNearestPoint(pos);

  polylines.forEach(poly => {
    let index = poly.indexOf(nearest);
    if (index !== -1) {
      poly.splice(index, 1);
    }
  });
}