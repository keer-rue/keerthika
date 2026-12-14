// RECURSIVE ROOMS
// ----------------------------------------------------------------
// The rule: start with one big rectangle. Each rectangle either
//   (a) SPLITS into two smaller rectangles at a random point, or
//   (b) STOPS and becomes a "room", decorated with one motif.
// The chance of splitting drops at every level, so each composition
// mixes large calm rooms with small busy ones.
//
// Constraints: only rectangles, circles and straight lines,
//              and only the 5 colors in PALETTE.
//
// Variation:   randomness (where to cut, which motif, which colors)
//              + recursion (the same rule repeated inside itself)
//              + interaction (click for a new layout; where you click
//                horizontally sets how dense it gets).
//
// Controls:    click  -> new composition (left = sparse, right = dense)
//              's'    -> save a PNG
// ----------------------------------------------------------------

// ---------- adjustable parameters ----------
let SPLIT_CHANCE = 0.85; // chance the first rectangle splits (0-1)
let DECAY = 0.12;        // how much that chance drops per level
let MAX_DEPTH = 8;       // never recurse deeper than this
let MIN_SIZE = 30;       // never make a room thinner than about this (px)
let GAP = 4;             // space between rooms (px)
const PALETTE = ['#f2e8cf', '#386641', '#6a994e', '#bc4749', '#1d3557'];
// --------------------------------------------

let seed;

function setup() {
  createCanvas(600, 600);
  noLoop(); // draw once; redraw only when the user clicks
  seed = floor(random(100000));
}

function draw() {
  randomSeed(seed); // same seed -> same picture, so a result can be reproduced
  background('#1b1b1b');
  divide(20, 20, width - 40, height - 40, 0);
}

// The recursive rule
function divide(x, y, w, h, depth) {
  let chance = SPLIT_CHANCE - depth * DECAY;

  if (depth < MAX_DEPTH && random() < chance) {
    // Wide rectangles usually get cut vertically, tall ones horizontally
    let vertical = w > h ? random() < 0.75 : random() < 0.25;

    if (vertical && w > MIN_SIZE * 2) {
      let cut = random(0.3, 0.7) * w;
      divide(x, y, cut, h, depth + 1);
      divide(x + cut, y, w - cut, h, depth + 1);
      return;
    } else if (!vertical && h > MIN_SIZE * 2) {
      let cut = random(0.3, 0.7) * h;
      divide(x, y, w, cut, depth + 1);
      divide(x, y + cut, w, h - cut, depth + 1);
      return;
    }
  }

  // Did not split: draw this rectangle as a finished room
  room(x + GAP / 2, y + GAP / 2, w - GAP, h - GAP);
}

// Decorate one room with a background color and one of four motifs
function room(x, y, w, h) {
  let bg = random(PALETTE);
  let fg = random(PALETTE.filter((c) => c !== bg)); // motif color is never the bg color

  noStroke();
  fill(bg);
  rect(x, y, w, h);

  let motif = floor(random(4));

  if (motif === 0) {
    // stripes, running along the room's long side
    stroke(fg);
    strokeWeight(2);
    let step = random([6, 8, 12]);
    if (w > h) {
      for (let i = x + step / 2; i < x + w; i += step) line(i, y, i, y + h);
    } else {
      for (let j = y + step / 2; j < y + h; j += step) line(x, j, x + w, j);
    }
  } else if (motif === 1) {
    // a single centered circle
    noStroke();
    fill(fg);
    circle(x + w / 2, y + h / 2, min(w, h) * 0.6);
  } else if (motif === 2) {
    // concentric squares
    noFill();
    stroke(fg);
    strokeWeight(2);
    for (let s = min(w, h) * 0.8; s > 4; s -= 10) {
      rect(x + w / 2 - s / 2, y + h / 2 - s / 2, s, s);
    }
  }
  // motif 3: leave the room plain (quiet space matters too)
}

function mousePressed() {
  seed = floor(random(100000));
  SPLIT_CHANCE = map(mouseX, 0, width, 0.4, 1.0, true);
  redraw();
}

function keyPressed() {
  if (key === 's') saveCanvas('recursive_rooms_' + seed, 'png');
}
