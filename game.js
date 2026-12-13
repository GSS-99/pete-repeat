var buttonColors = ["red", "blue", "green", "yellow"];
var gamePattern = [];
var userClickedPattern = [];
var started = false;
var acceptingInput = false;
var level = 0;
var bestScore = loadBest();

var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var isTouch = window.matchMedia("(hover: none)").matches;
var replayHint = isTouch ? "Tap Play again" : "Press any key to play again";

/* ---------- Helpers ---------- */

function playSound(name) {
  var audio = new Audio("sounds/" + name + ".mp3");
  var playing = audio.play();
  // Browsers block audio until the first user interaction; ignore that error
  if (playing && playing.catch) {
    playing.catch(function () {});
  }
}

function lightPad(color, duration) {
  var $pad = $("#" + color);
  $pad.addClass("lit");
  setTimeout(function () {
    $pad.removeClass("lit");
  }, duration);
}

function setState(state) {
  $("body").attr("data-state", state);
}

function setStatus(text) {
  $("#status").text(text);
}

function loadBest() {
  try {
    return parseInt(localStorage.getItem("pete-repeat-best"), 10) || 0;
  } catch (e) {
    return 0;
  }
}

function saveBest(score) {
  try {
    localStorage.setItem("pete-repeat-best", score);
  } catch (e) {
    // Storage can be unavailable (private mode); the score still shows for this visit
  }
}

/* ---------- Game flow ---------- */

function startGame() {
  if (started) return;
  started = true;
  setState("watching");
  $("#hub-label").text("Level");
  setStatus("Watch the sequence");
  setTimeout(function () {
    nextSequence();
  }, 700);
}

function startOver() {
  level = 0;
  gamePattern = [];
  started = false;
  acceptingInput = false;
}

function nextSequence() {
  userClickedPattern = [];
  level++;
  $("#level-title").text(level);

  var randomNumber = Math.floor(Math.random() * 4);
  var randomChosenColor = buttonColors[randomNumber];
  gamePattern.push(randomChosenColor);

  playSequence();
}

// Replays the whole pattern, getting a little faster every level
function playSequence() {
  acceptingInput = false;
  setState("watching");
  setStatus("Watch the sequence");

  var step = Math.max(360, 650 - level * 20);

  gamePattern.forEach(function (color, i) {
    setTimeout(function () {
      lightPad(color, step * 0.6);
      playSound(color);
    }, i * step);
  });

  setTimeout(function () {
    acceptingInput = true;
    setState("playing");
    setStatus("Your turn: 0 of " + gamePattern.length);
  }, gamePattern.length * step);
}

function checkAnswer(currentLevel) {
  if (userClickedPattern[currentLevel] === gamePattern[currentLevel]) {
    setStatus("Your turn: " + userClickedPattern.length + " of " + gamePattern.length);

    if (userClickedPattern.length === gamePattern.length) {
      acceptingInput = false;
      setStatus("Correct. Next round");
      setTimeout(function () {
        nextSequence();
      }, 1000);
    }
  } else {
    gameOver();
  }
}

function gameOver() {
  acceptingInput = false;
  playSound("wrong");

  var roundsCompleted = level - 1;
  var isNewBest = roundsCompleted > bestScore;

  if (isNewBest) {
    bestScore = roundsCompleted;
    saveBest(bestScore);
    $("#best").text(bestScore);
  }

  setState("over");
  $("#hub-label").text("Game over");
  $("#start").text("Play again");

  if (isNewBest) {
    setStatus("New best: " + roundsCompleted + (roundsCompleted === 1 ? " round" : " rounds") + ". " + replayHint);
  } else {
    setStatus("You reached level " + level + ". " + replayHint);
  }

  $("body").addClass("game-over");
  setTimeout(function () {
    $("body").removeClass("game-over");
  }, 350);

  var $console = $("#console");
  $console.removeClass("shake");
  void $console[0].offsetWidth; // restart the animation if it's still applied
  $console.addClass("shake");

  startOver();
}

/* ---------- Input ---------- */

$(".pad").on("click", function () {
  if (!acceptingInput) return;

  var userChosenColor = $(this).attr("id");
  lightPad(userChosenColor, 200);
  playSound(userChosenColor);
  userClickedPattern.push(userChosenColor);
  checkAnswer(userClickedPattern.length - 1);
});

$("#start").on("click", function () {
  startGame();
});

// Any key starts the game
$(document).on("keydown", function (e) {
  if (started) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (["Tab", "Shift", "Escape"].indexOf(e.key) !== -1) return;
  startGame();
});

$("#console").on("animationend", function () {
  $(this).removeClass("shake");
});

/* ---------- Intro ---------- */

$("#best").text(bestScore);

if (isTouch) {
  setStatus("Tap Start to play");
}

// One pass around the board on load, like the toy powering on
if (!reducedMotion) {
  ["green", "red", "blue", "yellow"].forEach(function (color, i) {
    setTimeout(function () {
      if (!started) lightPad(color, 220);
    }, 300 + i * 160);
  });
}