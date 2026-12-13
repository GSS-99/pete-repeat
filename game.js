var buttonColors = ["red","blue","green","yellow"];
var gamePattern = [];
var userClickedPattern = [];
var started = false;
var level = 0;

function playSound(name){
    var audio = new Audio ("sounds/" + name + ".mp3")
    audio.play();};

function startOver(){
    level = 0;
  gamePattern = [];
  started = false;
}

function nextSequence() {
    userClickedPattern = []; 
    var randomNumber = Math.floor(Math.random()*4);
    var randomChosenColor = buttonColors[randomNumber];
    console.log(randomNumber, randomChosenColor);
    $("h1").text("Level " + level);
    level++;
    $("#"+randomChosenColor).fadeOut(100).fadeIn(100);
    playSound(randomChosenColor);
    gamePattern.push(randomChosenColor);
};

function checkAnswer(currentLevel){
    if (userClickedPattern[currentLevel] === gamePattern[currentLevel]){
        console.log("Success!");
        if (userClickedPattern.length === gamePattern.length) {
            setTimeout(function () {
                nextSequence();
            }, 1000);
        }
    } else {
        console.log("Wrong answer");
        $("h1").text("Game Over, Press Any Key to Restart");
        $("body").css("background-color", "red");
        setTimeout(function (){
            $("body").css("background-color", "#011F3F");
        }, 1000);
        playSound("wrong");
        startOver();
    }
}

$(document).keydown (function() {
  if (!started) {
    setTimeout(function () {   
         nextSequence();
         }, 1000)};;
    started = true;});

$(".btn").click(function(){
    var userChosenColor =$(this).attr("id")
    console.log(userChosenColor);
    $("#"+userChosenColor).fadeOut(100).fadeIn(100);
    playSound(userChosenColor)
    userClickedPattern.push(userChosenColor);
    checkAnswer(userClickedPattern.length - 1);
});