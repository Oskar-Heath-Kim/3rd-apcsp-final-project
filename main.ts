//Global

let theNumber = 0
let timeStampPlayer = 0
let secondTimeStampPlayer = 0
let playerAnswerTime = 0
let difficulty = 0

let robotTime = 0

let param1 = 0
let param2 = 0

let robotCondtional = 0
let playerCondtional = 0

let tieBreaker = 0

let grid = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0]
]

let betweenRounds = false

//Constants

const maxCount = 60
const difficultyLevelOne = 20000
const difficultyLevelTwo = 10000
const difficultyLevelThree = 3000
const millisecondsToSeconds = 1000

const spacingX = 53
const spacingY = 40


//Functions

function giveTheNumber() {
    theNumber = randint(1, maxCount)
    info.setScore(theNumber)
    game.splash("Count to " + theNumber)
    //console.log("Count to " + theNumber)
}

function clankerTime() {
    if (difficulty == 1) {
        param1 = (theNumber * millisecondsToSeconds) + difficultyLevelOne
        param2 = Math.max(0, (theNumber * millisecondsToSeconds) - difficultyLevelOne)
        robotTime = randint(param2, param1)
    }
    else if (difficulty == 2) {
        param1 = (theNumber * millisecondsToSeconds) + difficultyLevelTwo
        param2 = Math.max(0, (theNumber * millisecondsToSeconds) - difficultyLevelTwo)
        robotTime = randint(param2, param1)
    }
    else {
        param1 = (theNumber * millisecondsToSeconds) + difficultyLevelThree
        param2 = Math.max(0, (theNumber * millisecondsToSeconds) - difficultyLevelThree)
        robotTime = randint(param2, param1)
    }
    //console.log("This is the robots time: " + robotTime + "ms")
}

function fillRandomIndex() {
    robotCondtional = Math.abs((theNumber * millisecondsToSeconds) - robotTime)
    playerCondtional = Math.abs((theNumber * millisecondsToSeconds) - playerAnswerTime)


    if (robotCondtional > playerCondtional) { //Human won
        fillRandomSquare(1)
    }
    else if (robotCondtional < playerCondtional) { //Robot won
        fillRandomSquare(2)
    }
    else { //Tie
        tieBreaker = randint(1, 2)
        if (tieBreaker == 1) {
            fillRandomSquare(1)
        }
        else {
            fillRandomSquare(2)
        }
    }


}

function fillRandomSquare(valueToFill: number) {
    let emptySquares: number[][] = []

    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (grid[row][col] == 0) {
                emptySquares.push([row, col])
            }
        }
    }


    if (emptySquares.length > 0) {
        let randomIndex = randint(0, emptySquares.length - 1)
        let pickedSquare = emptySquares[randomIndex]


        let targetRow = pickedSquare[0]
        let targetCol = pickedSquare[1]


        grid[targetRow][targetCol] = valueToFill

        //console.log("Filled square at Row: " + targetRow + ", Col: " + targetCol)
        drawGrid()
    } else {
        //console.log("The grid is completely full!")
    }


   /* console.log("--- CURRENT BOARD ---")
    for (let row = 0; row < 3; row++) {
        let val0 = grid[row][0]
        let val1 = grid[row][1]
        let val2 = grid[row][2]
        console.log(" " + val0 + " | " + val1 + " | " + val2)
        if (row < 2) {
            console.log("-----------")
        }
    }
    console.log("---------------------")
    console.log(checkGameStatus())*/
}

function checkGameStatus(): string {
    const winConditions = [
        [grid[0][0], grid[0][1], grid[0][2]],
        [grid[1][0], grid[1][1], grid[1][2]],
        [grid[2][0], grid[2][1], grid[2][2]],
        [grid[0][0], grid[1][0], grid[2][0]],
        [grid[0][1], grid[1][1], grid[2][1]],
        [grid[0][2], grid[1][2], grid[2][2]],
        [grid[0][0], grid[1][1], grid[2][2]],
        [grid[0][2], grid[1][1], grid[2][0]]
    ];
    for (let i = 0; i < winConditions.length; i++) {
        let a = winConditions[i][0];
        let b = winConditions[i][1];
        let c = winConditions[i][2];

        if (a == b && b == c && a != 0) {
            if (a == 1){
                game.gameOver(true)
                return "Player 1 Wins!";
            }
            if (a == 2){ 
                game.gameOver(false)
                return "Robot Wins!"}
        }
    }
    let emptyCount = 0;
    for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
            if (grid[r][c] == 0) {
                emptyCount++;
            }
        }
    }

    if (emptyCount == 0) {
        return "Draw!";
    }

    return "Game Ongoing";
}

function drawGrid() {
    let oldMarkers = sprites.allOfKind(SpriteKind.Player)
    for (let marker of oldMarkers) {
        marker.destroy()
    }
    let startX = 26
    let startY = 20
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            let value = grid[row][col]

            if (value != 0) {
                let mySprite: Sprite = null

                if (value == 1) {
                    mySprite = sprites.create(assets.image`X`, SpriteKind.Player)
                } else if (value == 2) {
                    mySprite = sprites.create(assets.image`O`, SpriteKind.Player)
                }
                mySprite.x = startX + (col * spacingX)
                mySprite.y = startY + (row * spacingY)
            }
        }
    }
}


//Event Handlers


controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (betweenRounds == false) {
        giveTheNumber()
        timeStampPlayer = control.millis()
        clankerTime()
        betweenRounds = true
    } else {
        secondTimeStampPlayer = control.millis()
        playerAnswerTime = secondTimeStampPlayer - timeStampPlayer
        //console.log("Player Response Time: " + playerAnswerTime + "ms")
        fillRandomIndex()
        betweenRounds = false
    }
})


//Main


scene.setBackgroundImage(assets.image`board`)


while (!(difficulty == 1 || difficulty == 2 || difficulty == 3)) {
    difficulty = game.askForNumber("Select a difficulty, using an integer between 1-3, lower is easier", 1)
}