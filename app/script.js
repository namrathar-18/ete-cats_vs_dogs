const CAT_FACTS = [
  "Cats spend ~70% of their lives sleeping.",
  "A group of cats is called a clowder.",
  "Cats can rotate their ears 180 degrees.",
  "Cats have five toes on front paws, four on back."
];

const DOG_FACTS = [
  "Dogs have a sense of smell ~40x stronger than humans.",
  "A dog's nose print is as unique as a human fingerprint.",
  "Dogs can learn more than 150 words and gestures.",
  "Three dogs survived the Titanic sinking in 1912."
];

let votes = JSON.parse(localStorage.getItem("cats_vs_dogs_votes")) || {
  cats: 0,
  dogs: 0
};

function applyConfig() {
  const cfg = window.APP_CONFIG || {};
  if (cfg.appTitle) {
    document.getElementById("app-title").innerText = cfg.appTitle;
    document.title = cfg.appTitle;
  }
  if (cfg.welcomeMessage) {
    document.getElementById("welcome-message").innerText = cfg.welcomeMessage;
  }
  if (cfg.environment) {
    document.getElementById("meta-env").innerText = cfg.environment;
  }
  if (cfg.configSource) {
    document.getElementById("meta-source").innerText = cfg.configSource;
  }
}

function renderVotes(lastChoice) {
  const cats = votes.cats;
  const dogs = votes.dogs;
  const total = cats + dogs;

  document.getElementById("cats-count").innerText = cats;
  document.getElementById("dogs-count").innerText = dogs;

  const catPct = total > 0 ? (cats / total) * 100 : 50;
  const dogPct = total > 0 ? (dogs / total) * 100 : 50;
  document.getElementById("bar-cat").style.width = catPct.toFixed(1) + "%";
  document.getElementById("bar-dog").style.width = dogPct.toFixed(1) + "%";

  const statusText = lastChoice
    ? `Total Votes: ${total} (${catPct.toFixed(1)}% Cats / ${dogPct.toFixed(1)}% Dogs) — Last voted: ${lastChoice.toUpperCase()}`
    : `Total Votes: ${total}`;
  document.getElementById("status-msg").innerText = statusText;
}

function castVote(animal) {
  if (animal === "cat") {
    votes.cats += 1;
    const fact = CAT_FACTS[votes.cats % CAT_FACTS.length];
    document.getElementById("cat-fact").innerText = fact;
  } else if (animal === "dog") {
    votes.dogs += 1;
    const fact = DOG_FACTS[votes.dogs % DOG_FACTS.length];
    document.getElementById("dog-fact").innerText = fact;
  }
  localStorage.setItem("cats_vs_dogs_votes", JSON.stringify(votes));
  renderVotes(animal);
}

function resetVotes() {
  votes = { cats: 0, dogs: 0 };
  localStorage.setItem("cats_vs_dogs_votes", JSON.stringify(votes));
  renderVotes();
}

document.addEventListener("DOMContentLoaded", () => {
  applyConfig();
  renderVotes();
});
