
let map;
let guessCount = 0;
let score = 0;
let currentBuildingIndex = 0;
let shuffledBuildings = [];


// CYPRESS HALL (D1) -- assigned 
const cypressHall = {
  north: 34.23670956809612,
  south: 34.23603244622973,
  east: -118.52928320812919,
  west: -118.5300812496159
};

// NORDHOFF HALL (D2)
const nordhoffHall = {
  north: 34.23669378443125,
  south: 34.235980359706375,
  east: -118.53011179669099,
  west: -118.53093083925667
};

// MANZANITA HALL (C3)
const manzanitaHall = {
  north: 34.23784513379834,
  south: 34.23689812146432,
  east: -118.52950677111706,
  west: -118.53064655762454
};

// PLAZA DEL SOL (C4)
const plazaDelSol = {
  north: 34.23996282307301,
  south: 34.23972230272591,
  east: -118.52657233669892,
  west: -118.52701563308946
};

// SIERRA HALL (E6)
const sierraHall = {
  north: 34.23844219209301,
  south: 34.23811412486932,
  east: -118.53005349093222,
  west: -118.53137244723654
};


// mush them all together
const buildings = [
  { name: "Cypress Hall (D1)", bounds: cypressHall },
  { name: "Nordhoff Hall (D2)", bounds: nordhoffHall },
  { name: "Manzanita Hall (C3)", bounds: manzanitaHall },
  { name: "Plaza del Sol (C4)", bounds: plazaDelSol },
  { name: "Sierra Hall (E6)", bounds: sierraHall }
];

// random order questions but no repeats until all have been used
function shuffleBuildings() {
    shuffledBuildings = [...buildings]; // copy array
    for (let i = shuffledBuildings.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledBuildings[i], shuffledBuildings[j]] =
            [shuffledBuildings[j], shuffledBuildings[i]];
    }
}
/* debug function bc the the coordiantes were givign me attitude
function debugDrawAllBuildings() {
    buildings.forEach(b => {
        new google.maps.Rectangle({
            strokeColor: "#00ff00",
            strokeOpacity: 1,
            strokeWeight: 2,
            fillColor: "#00ff00",
            fillOpacity: 0.25,
            map: map,
            bounds: b.bounds,
            clickable: false
        });
    });
}
*/
function initMap() {
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 34.2398, lng: -118.5286 },
        zoom: 18,
        styles: [
            {
                featureType: "all",
                elementType: "labels",
                stylers: [{ visibility: "off" }]
            }
        ]
    });

    // listens for double-clicks
    map.addListener("dblclick", handleGuess);

    document.getElementById("info").innerHTML =
        "Double-click a building on campus. Total guesses: 5";

    shuffleBuildings();    // prepare a random order
    chooseNextBuilding();  // ask for the first one

}

function chooseNextBuilding() {
    if (currentBuildingIndex >= shuffledBuildings.length) {
        shuffleBuildings();
        currentBuildingIndex = 0;
    }

    const building = shuffledBuildings[currentBuildingIndex];
    document.getElementById("info").innerText =
        "Click on: " + building.name;
}

function handleGuess(event) {
    if (guessCount >= 5) return;

    const lat = event.latLng.lat();
    const lng = event.latLng.lng();
    console.log("Clicked:", lat, lng);

    guessCount++;

    const correctBox = shuffledBuildings[currentBuildingIndex].bounds;

    let isCorrect =
        lat < correctBox.north &&
        lat > correctBox.south &&
        lng < correctBox.east &&
        lng > correctBox.west;

    if (isCorrect) {
        drawRectangle(correctBox, "green");
        score++;
    } else {
        drawRectangle({
            north: lat + 0.0001,
            south: lat - 0.0001,
            east: lng + 0.0001,
            west: lng - 0.0001
        }, "red");
    }

    updateScore();

    currentBuildingIndex++;  // move to the next building

    if (guessCount < 5) {
        chooseNextBuilding();
    } else {
        document.getElementById("info").innerText =
        "Game over! Final score: " + score + "/5";

        document.getElementById("playAgain").style.display = "block";
    }
}

function drawRectangle(bounds, color) {
    new google.maps.Rectangle({
        strokeColor: color,
        strokeOpacity: 0.8,
        strokeWeight: 2,
        fillColor: color,
        fillOpacity: 0.35,
        map: map,
        bounds: bounds,
        clickable: false
    });
}

// ==============================
// UPDATE SCORE MESSAGE
// ==============================
function updateScore() {
    document.getElementById("score").innerText =
        "Score: " + score + " / " + guessCount;
}

function resetGame() {
    guessCount = 0;
    score = 0;
    currentBuildingIndex = 0;

    // Reinitialize map
    map = new google.maps.Map(document.getElementById("map"), {
        center: { lat: 34.2398, lng: -118.5286 },
        zoom: 18,
        styles: [
            {
                featureType: "all",
                elementType: "labels",
                stylers: [{ visibility: "off" }]
            }
        ]
    });

    // reattaching the listener
    map.addListener("dblclick", handleGuess);

    // new order for buildings
    shuffleBuildings();
    chooseNextBuilding();

    // reset the score
    updateScore();

    // play again hides
    document.getElementById("playAgain").style.display = "none";
}
document.getElementById("playAgain").addEventListener("click", resetGame);

