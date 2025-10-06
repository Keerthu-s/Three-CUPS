// CUP GAME
// get the html container into a variable
let cnt = document.getElementById("cnt");
let speedMod;
let winIdx;
let winCup;
let endDuration;
let mutex = false;


// move operations perform in random
// 1. mvl
// 2. mvfl
// 3. mvr
// 4. mvfr
// This is a IMPURE FUNCTION
// It alters the GLOBAL cupOrd variable
function inv(s) {
    switch(s) {
        case "r":
            return "l";
        case "l":
            return "r";
        case "fr":
            return "fl";
        case "fl":
            return "fr";
        case "u":
            return "d";
        case "d":
            return "u";
        default:
            shw_err(3);
    }
}
function sleep(time) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            resolve();
        }, time);
    });
}

function animate(pos1, pos2, operator, animDuration) {
    return new Promise((resolve, reject) => {
        // See top
        animDuration = (operator === "r" || operator === "l") ?
            animDuration * speedMod : animDuration;

        let direc = (Math.round(Math.random())) ? "u" : "d";

        let cup1 = cnt.children.item(pos1);
        let class1 = "m"+operator+direc;
        cup1.classList.toggle(class1);
        cup1.style.animationDuration = animDuration+"ms";

        let cup2 = cnt.children.item(pos2);
        let class2 = "m"+inv(operator)+inv(direc);
        cup2.classList.toggle(class2);
        cup2.style.animationDuration = animDuration+"ms";

        cup1.style.animationPlayState = "running";
        cup2.style.animationPlayState = "running";

        setTimeout(() => {
            // cleanup
            cup1.classList.toggle(class1);
            cup1.style = "";
            cup2.classList.toggle(class2);
            cup2.style = "";
            resolve();
        }, animDuration);
    });
}
function spl_animate(pos, operator, animDuration) {
    return new Promise((resolve, reject) => {
        let cup = cnt.children.item(pos);
        let coin = document.getElementsByClassName("coin")[0];
        if(operator === "u") {
            // cleanup start
            cup.style = "";
            cup.classList.remove("md");
            cup.classList.remove("mu");
            let classnm = "m" + operator;
            cup.classList.toggle(classnm);
            cup.style.animationDuration = animDuration+"ms";
            cup.style.animationPlayState = "running";

            setTimeout(() => {
                //no cleanup
                resolve();
            }, animDuration);
        } else if(operator === "d") {
            // cleanup start
            cup.style = "";
            cup.classList.remove("md");
            cup.classList.remove("mu");
            let classnm = "m" + operator;
            cup.classList.toggle(classnm);
            cup.style.animationDuration = animDuration+"ms";
            cup.style.animationPlayState = "running";

            setTimeout(() => {
                // cleanup
                cup.classList.remove("md");
                resolve();
            }, animDuration);
        } else if(operator === "c") {
            coin.style = "";
            coin.style.transitionDuration = animDuration+"ms";
            let classnm = "mt"+pos;
            coin.classList.toggle(classnm);
            
            setTimeout(() => {
                resolve();
            }, animDuration);
        } else if(operator === "f") {
            setTimeout(() => {
                coin.classList.toggle("fdc");
                resolve();
            }, animDuration);
        } else {
            reject();
        }
    });
}
function swap_cup(pos1, pos2) {
    let prevOrd = [];
    // store the previous order
    for(let elem of cnt.children) {
        prevOrd.push(elem);
        //cnt.removeChild(elem);
    }
    let t1 = prevOrd[pos1];
    prevOrd[pos1] = prevOrd[pos2];
    prevOrd[pos2] = t1;
    // append the elements
    for(let elem of prevOrd) {
        cnt.removeChild(elem);
        cnt.appendChild(elem);
    }
}
function move(pos, operator, animDuration) {
    return new Promise(async (resolve, reject) => {
        switch(operator) {
            case "r":   // move right
                if(pos === 0 || pos === 1) {
                    await animate(pos, pos+1, operator, animDuration);
                    swap_cup(pos, pos+1);
                } else { shw_err(2); reject(); }
                break;
            case "fr":  // move far right
                if(pos === 0) {
                    await animate(pos, pos+2, operator, animDuration);
                    swap_cup(pos, pos+2);
                } else { shw_err(2); reject(); }
                break;
            case "l":   // move left
                if(pos === 1 || pos === 2) {
                    await animate(pos, pos-1, operator, animDuration);
                    swap_cup(pos, pos-1);
                } else { shw_err(2); reject(); }
                break;
            case "fl":  // move far left
                if(pos === 2) {
                    await animate(pos, pos-2, operator, animDuration);
                    swap_cup(pos, pos-2);
                } else { shw_err(2); reject(); }
                break;
            case "u":
                await animate(pos, -1, operator, animDuration);
                break;
            case "d":
                await animate(pos, -1, operator, animDuration);
                break;
            default:
                shw_err(1);
                reject();
                break;
        }
        resolve();
    });
}
function shw_err(code) {
    // 1 -> error when user give other than r, fr, l, fl
    // 2 -> error when the pos is out of range for opetn
    switch(code) {
        case 1:
            console.log("Error invalid Operator");
            break;
        case 2:
            console.log("Error cannot perform operation on given positions");
            break;
        case 3:
            console.log("Error given symbol has no inverse symbol found!");
            break;
        case 4:
            console.log("Error invalid Position!");
            break;
        default:
            console.log("ERROR: Invalid ERR code!!");
    }
}

function init_game(animDuration) {
    return new Promise(async (resolve, reject) => {
        // 1. choose a win cup index
        // 2. show the move up animation
        // 3. show the coin move under animation
        // 4. show the move down animation
        // 5. show the coin disappear animation
        // choose rand index
        let randIdx = Math.round(Math.random()*2);
        winIdx = randIdx;
        let cup = cnt.children.item(randIdx);
        winCup = cup;
        await spl_animate(winIdx, "u", animDuration);
        await spl_animate(winIdx, "c", animDuration);
        spl_animate(winIdx, "d", animDuration);
        await sleep(animDuration);
        await spl_animate(winIdx, "f", 0);
        resolve();
    }); 
}
function end_game(animDuration) {
    return new Promise(async (resolve, reject) => {

        // 1. find the actual index of win cup
        // 2. call the c spl_anim with prev pos (winIdx)
        // 3. call the c spl_anim with new pos (findIdx)
        // 4. unset f for coin
        // 5. call the z unset coin
        // 6. call the move up animation
        // 7. call the c to unset coin to send home
        // 8. call the move down animation
        let cups = [];
        for(let cup of cnt.children) {
            cups.push(cup);
        }
        let findIdx = cups.indexOf(winCup); 
        await spl_animate(winIdx, "c", 0);
        await spl_animate(findIdx, "c", 0);
        await spl_animate(findIdx, "f", 0);
        spl_animate(findIdx, "u", animDuration);
        await sleep(animDuration);
        spl_animate(findIdx, "c", animDuration);
        spl_animate(findIdx, "d", animDuration);
        await sleep(animDuration);
        resolve();
    });
}

function getRandOperator(pos) {
    switch(pos) {
        case 0:
            // r fr
            return (Math.round(Math.random())) ? "r" : "fr";
        case 1:
            // l r
            return (Math.round(Math.random())) ? "r" : "l";
        case 2:
            // l fl
            return (Math.round(Math.random())) ? "l" : "fl";
        default:
            shw_err(4);
            break;
    }
}
async function start() {
    await init_game(1000);
    let select = document.querySelector("select[name='level']");
    let animDuration = Number(select.options[select.selectedIndex].value);
    let level = document.getElementById("level");
    level.innerText = "level: "+select.options[select.selectedIndex].innerText;
    if(animDuration > 0) {
        for(let i = 0;i < 15;i++) {
            let randPos = Math.round(Math.random()*2);
            await move(randPos, getRandOperator(randPos), animDuration);
        }
    }
    else {
        window.alert("animDuration cannot be less than or equal to zero");
    }
    addListeners();
    // to control the end animations
    endDuration = 1000;
}

function addListeners() {
    let c1 = document.querySelector(".c1");
    let c2 = document.querySelector(".c2");
    let c3 = document.querySelector(".c3");

    let cups = [c1, c2, c3];
    for(let cup of cups) {
        cup.addEventListener("click", handleClick);
    }
}
function removeListeners() {
    let c1 = document.querySelector(".c1");
    let c2 = document.querySelector(".c2");
    let c3 = document.querySelector(".c3");

    let cups = [c1, c2, c3];
    for(let cup of cups) {
        cup.removeEventListener("click", handleClick);
    }

}
async function handleClick() {
    if(mutex === false) {
        mutex = true;
        console.log("Captured the first event");
        await end_game(endDuration);
        //console.log(this);
        if(winCup === this) {
            window.alert("You Won!");
            let scoreEle = document.getElementById("score");
            let score = Number(scoreEle.innerText.split(" ")[1])
            scoreEle.innerText = "score: "+(++score);
        } else {
            window.alert("You Lose!");
        }
        removeListeners();
        mutex = false;
    }
    else {
        console.log(this);
    }
}
// GAME

// this is the speed moderator 
// (this variable is directly divided)
// to the r and l operators only
// but fr and fl operators are unaffected
// see inside the animate function for more info
speedMod = 1/2;

//start();

// ADD EVENT LISTENERS TO CUPS
//addListeners();
let coin = document.getElementsByClassName("coin")[0];
