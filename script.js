import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDZNW1RLBlwYFqe_q4a8GJoEW6M9WQlO2E",
  authDomain: "ranking-expodom-2026.firebaseapp.com",
  projectId: "ranking-expodom-2026",
  storageBucket: "ranking-expodom-2026.firebasestorage.app",
  messagingSenderId: "982224570945",
  appId: "1:982224570945:web:1577ec6fef9e688c2554c0"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const cardsData = [
  "https://admin.cnnbrasil.com.br/wp-content/uploads/sites/12/2023/03/230323132536-interstellar-lab-story-card.webp?w=1320&h=742&crop=0",
  "https://admin.cnnbrasil.com.br/wp-content/uploads/sites/12/2023/03/Screenshot-2023-03-25-123051.jpg?w=1320&h=742&crop=0",
  "https://admin.cnnbrasil.com.br/wp-content/uploads/sites/12/2023/03/230322103339-agriculture-on-mars-interstellar-lab-body.webp?w=1320&h=742&crop=0",
  "https://admin.cnnbrasil.com.br/wp-content/uploads/sites/12/2023/03/Screenshot-2023-03-25-123248.jpg?w=1320&h=742&crop=0",
  "https://www.sygmasistemas.com.br/wp-content/uploads/2024/09/agricultura-moderna.jpg",
  "https://img.odcdn.com.br/wp-content/uploads/2017/04/20170428115822.jpg"
];

let cards = [...cardsData, ...cardsData];
cards.sort(() => Math.random() - 0.5);

const board = document.getElementById("gameBoard");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");

let firstCard = null;
let secondCard = null;
let lock = false;
let score = 0;
let timer = 0;
let interval;
let player = "";

window.startGame = function(){
  player = document.getElementById("playerName").value;

  if(player.length < 2){
    alert("Digite seu nome");
    return;
  }

  document.getElementById("startScreen").style.display = "none";

  interval = setInterval(()=>{
    timer++;
    timerEl.innerText = timer;
  },1000);
}

cards.forEach(src=>{
  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
    <div class="front">🚀</div>
    <div class="back">
      <img src="${src}">
    </div>
  `;

  card.addEventListener("click",()=>flipCard(card,src));

  board.appendChild(card);
});

function flipCard(card,src){

  if(lock || card.classList.contains("flip")) return;

  card.classList.add("flip");

  if(!firstCard){
    firstCard = {card,src};
    return;
  }

  secondCard = {card,src};

  if(firstCard.src === secondCard.src){

    score += 10;
    scoreEl.innerText = score;

    firstCard = null;
    secondCard = null;

    if(document.querySelectorAll(".flip").length === cards.length){
      finishGame();
    }

  }else{

    lock = true;

    setTimeout(()=>{
      firstCard.card.classList.remove("flip");
      secondCard.card.classList.remove("flip");

      firstCard = null;
      secondCard = null;
      lock = false;
    },1000);
  }
}

async function finishGame(){

  clearInterval(interval);

  await addDoc(collection(db,"ranking"),{
    nome:player,
    pontos:score,
    tempo:timer
  });

  alert(`Parabéns ${player}! Pontuação: ${score}`);

  loadRanking();
}

async function loadRanking(){

  const rankingList = document.getElementById("rankingList");
  rankingList.innerHTML = "";

  const q = query(collection(db,"ranking"),orderBy("pontos","desc"),limit(10));

  const querySnapshot = await getDocs(q);

  querySnapshot.forEach((doc)=>{
    const data = doc.data();

    rankingList.innerHTML += `
      <li>
        🧑 ${data.nome} - ${data.pontos} pts - ⏱️ ${data.tempo}s
      </li>
    `;
  });
}

loadRanking();
