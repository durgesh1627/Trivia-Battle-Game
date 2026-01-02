//Section First (Input)
let player1=document.getElementById("player1")
let player2=document.getElementById("player2")

let roundNumber = 0; // start from 0


document.getElementById("inputBtn").addEventListener("click",function(){

    if(player1.value=="" && player2.value=="") {
          alert("Please give the players name!")
          return;
    }

    if(player1.value=="") {
          alert("Please give the first player name!")
          return;
    }
     if(player2.value==""){
          alert("Please give the second player name!")
          return;
    }
if(player1.value==player2.value){
    alert("Both players name can't be same!")
    return;
}

let input_check=document.querySelector(".input_check")
let category_section=document.querySelector(".category_section")

input_check.classList.add("hide")
category_section.classList.remove("hide")
category_section.classList.add("show")
})

//Second Section (fetch category) 

// Second Section (fetch category)

let categoriesID = document.getElementById("categoriesID");
let startBtn = document.getElementById("startgame");

let selectedCategory = null;
let usedCategories = [];   
let allCategories = [];

fetch("https://the-trivia-api.com/v2/categories")
  .then(res => res.json())
  .then(data => {
    allCategories = Object.keys(data);
    renderCategories(allCategories); // ✅ ONLY render point
  })
  .catch(err => {
    console.error("Error in loading categories", err);
  });

  function renderCategories(allCategories) {
  categoriesID.innerHTML = ""; // clear old cards

  allCategories.forEach(catName => {
    let card = document.createElement("div");
    card.classList.add("card");
    card.innerText = catName;

    // 🔒 already used category
    if (usedCategories.includes(catName)) {
      card.classList.add("used");
      categoriesID.appendChild(card);
      return; // ❌ no click
    }

    // ✅ unused category (clickable)
    card.addEventListener("click", () => {
      document.querySelectorAll(".card").forEach(c =>
        c.classList.remove("active")
      );

      card.classList.add("active");
      selectedCategory = catName;
      startBtn.disabled = false;
    });

    categoriesID.appendChild(card);
  });
}


  //back button

  let backBtn = document.getElementById("backBtn");

backBtn.addEventListener("click", function () {
  
  document.querySelector(".category_section").classList.add("hide");
  document.querySelector(".category_section").classList.remove("show");

  
  document.querySelector(".input_check").classList.remove("hide");
  document.querySelector(".input_check").classList.add("show");

  // optional reset
  selectedCategory = null;
  startBtn.disabled = true;

  document.querySelectorAll(".card").forEach(card => {
    card.classList.remove("active");
  });
});




// ========== SCREEN 3 : GAMEPLAY LOGIC ==========

let gameplaySection = document.querySelector(".gameplay_section");
let nextBtn = document.getElementById("nextQuestionBtn");

let roundInfo = document.getElementById("roundInfo");
let categoryInfo = document.getElementById("categoryInfo");
let turnInfo = document.getElementById("turnInfo");
let scoreInfo = document.getElementById("scoreInfo");
let questionText = document.getElementById("questionText");
let optionsBox = document.getElementById("optionsBox");
let levelInfo = document.getElementById("levelInfo");


let currentIndex = 0;

let scores = {
  p1: 0,
  p2: 0
};

let turnOrder = ["p1", "p2", "p1", "p2", "p1", "p2"];

let points = {
  easy: 10,
  medium: 15,
  hard: 20
};

let questions = [];

/* 🔹 Start Game (Screen 2 → Screen 3) */

let categoryRound = document.getElementById("categoryRound");

startBtn.addEventListener("click", startRound);

function startRound() {

      roundNumber++; 

  document.querySelector(".category_section").classList.add("hide");

  gameplaySection.classList.remove("hide");
  gameplaySection.classList.add("show");

  currentIndex = 0;
  questions = [];
 
  roundInfo.innerText = "Round " + roundNumber;

  categoryInfo.innerText = "Category: " + selectedCategory;

  usedCategories.push(selectedCategory);

  loadQuestions();
}

/* 🔹 Fetch Questions */
function loadQuestions() {
  fetch(`https://the-trivia-api.com/v2/questions?categories=${selectedCategory}&limit=20`)
    .then(res => res.json())
    .then(data => {

      let easy = data.filter(q => q.difficulty === "easy").slice(0, 2);
      let medium = data.filter(q => q.difficulty === "medium").slice(0, 2);
      let hard = data.filter(q => q.difficulty === "hard").slice(0, 2);

      questions = [
        ...easy,     // first 2
        ...medium,   // next 2
        ...hard      // last 2
      ];

      console.log("FINAL ORDER:", questions.map(q => q.difficulty));
      showQuestion();
    })
    .catch(err => console.error("Error loading questions", err));
}



/* 🔹 Show Question */
function showQuestion() {
  nextBtn.disabled = true;
  optionsBox.innerHTML = "";

  let q = questions[currentIndex];
  levelInfo.innerText =
  "Level: " + q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1);

  let currentPlayer = turnOrder[currentIndex];

  turnInfo.innerText =
    "Turn: " + (currentPlayer === "p1" ? player1.value : player2.value);

  scoreInfo.innerText =
    `${player1.value}: ${scores.p1} | ${player2.value}: ${scores.p2}`;

  questionText.innerText = q.question.text;

  let allOptions = [...q.incorrectAnswers, q.correctAnswer];
  allOptions.sort(() => Math.random() - 0.5);

  allOptions.forEach(opt => {
    let option = document.createElement("div");
    option.classList.add("option");
    option.innerText = opt;

   option.addEventListener("click", () => {
  document.querySelectorAll(".option").forEach(o => {
    o.style.pointerEvents = "none";
  });

  // ✅ User clicked correct answer
  if (opt === q.correctAnswer) {
    option.classList.add("correct");
    scores[currentPlayer] += points[q.difficulty];
  } 
  // ❌ User clicked wrong answer
  else {
    option.classList.add("wrong");

    // show correct answer differently
    document.querySelectorAll(".option").forEach(o => {
      if (o.innerText === q.correctAnswer) {
        o.classList.add("correct-light");
      //  o.innerHTML += "     ✔ Correct Answer";
      }
    });
  }

  scoreInfo.innerText =
    `${player1.value}: ${scores.p1} | ${player2.value}: ${scores.p2}`;

  nextBtn.disabled = false;
});


    optionsBox.appendChild(option);
  });
}

/* 🔹 Next Question */
nextBtn.addEventListener("click", () => {
  currentIndex++;

  if (currentIndex < questions.length) {
    showQuestion();
  } else {

      showRoundSummary()  

  }
    
});
    // ========= SCREEN 4 : ROUND SUMMARY =========

let category_section = document.querySelector(".category_section");

let roundSummary = document.querySelector(".round_summary");
let summaryP1 = document.getElementById("summaryP1");
let summaryP2 = document.getElementById("summaryP2");

let nextRoundBtn = document.getElementById("nextRoundBtn");
let endGameBtn = document.getElementById("endGameBtn");

function showRoundSummary() {
  gameplaySection.classList.add("hide");
  roundSummary.classList.remove("hide");
  roundSummary.classList.add("show");

  summaryP1.innerText = `${player1.value} Score: ${scores.p1}`;
  summaryP2.innerText = `${player2.value} Score: ${scores.p2}`;

  // Disable next round if no categories left
  if (usedCategories.length === document.querySelectorAll(".card").length) {
    nextRoundBtn.disabled = true;
  }
}

// Next Round
nextRoundBtn.addEventListener("click", () => {
  roundSummary.classList.add("hide");

  // Reset category screen
  category_section.classList.remove("hide");
  category_section.classList.add("show");

  categoryRound.innerText = "Round:" + (roundNumber + 1);

  // Reset gameplay state
  selectedCategory = null;
  startBtn.disabled = true;
  currentIndex = 0;
  questions = [];

  renderCategories(allCategories);

});

// End Game
endGameBtn.addEventListener("click", () => {
  roundSummary.classList.add("hide");
  showFinalResult();
});



// screen 5

let finalResultSection = document.querySelector(".final_result");
let finalP1 = document.getElementById("finalP1");
let finalP2 = document.getElementById("finalP2");
let winnerText = document.getElementById("winnerText");
let restartGameBtn = document.getElementById("restartGameBtn");


function showFinalResult() {
  roundSummary.classList.add("hide");

  finalResultSection.classList.remove("hide");
  finalResultSection.classList.add("show");

  finalP1.innerText = `${player1.value}: ${scores.p1}`;
  finalP2.innerText = `${player2.value}: ${scores.p2}`;

  if (scores.p1 > scores.p2) {
    winnerText.innerText = `${player1.value} Wins 🎉`;
  } else if (scores.p2 > scores.p1) {
    winnerText.innerText = `${player2.value} Wins 🎉`;
  } else {
    winnerText.innerText = "It's a Draw 🤝";
  }
}



restartGameBtn.addEventListener("click", () => {
  // Hide Final Result
  finalResultSection.classList.add("hide");

  // RESET ALL GAME DATA
  roundNumber = 0;

  scores.p1 = 0;
  scores.p2 = 0;

  usedCategories = [];
  selectedCategory = null;

  currentIndex = 0;
  questions = [];

  startBtn.disabled = true;

  // RESET ROUND TEXT
  roundInfo.innerText = "";
  categoryRound.innerText = "Round:01";

  //  CLEAR CATEGORY SELECTION
  renderCategories(allCategories);

  // GO BACK TO FIRST SCREEN
  document.querySelector(".input_check").classList.remove("hide");

  // Hide other screens
  gameplaySection.classList.add("hide");
  roundSummary.classList.add("hide");
  category_section.classList.add("hide");
});
