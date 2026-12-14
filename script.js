let base = 1;
let multiplier = 1;
let exponencial = 1;
let money = 0;
let time = 100;
let upgrades = [
    {
        name:"Better Base",
        type:"base",
        cost: 10,
        level: 0,
        power: 2,
        max: 5,
    },
    {
        name:"More Multi",
        type:"multiplier",
        cost: 50,
        level:0,
        power: 1,
        max: 5,
    },
    {
        name:"Exponencial gives more",
        type:"exponencial",
        cost: 500,
        level:0,
        power: 0.1,
        max: 5,
    },
    {
        name:"Critical Base",
        type:"base",
        cost: 250,
        level: 0,
        power: 5,
        max: 3,
    },
    {
        name:"THE CRASIEST EXPONENCIAL BOOST",
        type:"exponencial",
        cost: 1500,
        level: 0,
        power: 1,
        max: 1,
    },
];
let PP = 0;
let nextPPcost = 1000000;
let prestigeMulti = 1;
let PU = [
    {
        name: "PP Multiplier",
        type: "multiplier",
        cost: 1,
        level: 0,
        power: 0.5,
        max: 10
    },
    {
        name: "Starting Base",
        type: "base",
        cost: 3,
        level: 0,
        power: 1,
        max: 10
    },
    {
        name: "Starting Multiplier",
        type: "multiplier",
        cost: 5,
        level: 0,
        power: 1,
        max: 5
    },
];
function formatNumber(num){
    const suffixes = [
        "","K","M","B","T","Qa","Qi","Sx","Sp","Oc","No","Dc","UDc"
    ];
    if(num < 1000) return num.toFixed(2);
    let tier = Math.floor(Math.log10(Math.abs(num)) / 3);
    if(tier >= suffixes.length) return num.toExponential(2);
    let scaled = num / Math.pow(1000, tier);
    return scaled.toFixed(2) + suffixes[tier];
}
function buyUpgrade(id){
    let upgrade = upgrades[id]; 
    if(money >= upgrade.cost && upgrade.level < upgrade.max){
        money -= upgrade.cost;
        upgrade.level++;
        switch(upgrade.type){
            case "base":
                base += upgrade.power;
                break;
            case "multiplier":
                multiplier += upgrade.power;
                break;
            case "exponencial":
                exponencial += upgrade.power;
                break;
        }
        upgrade.cost *= 1.5;
        renderUpgrades();
    }
}
function calculatePP(){
    let tier = Math.floor(Math.log(Math.max(money,1000000) / 1000000) / Math.log(2.5));
    let currentCost = 1000000 * Math.pow(2.5, tier);
    let nextCost = currentCost * 2.5;
    let progress = money < 1000000 ? money / 1000000 : 1 + (money - currentCost) / (nextCost - currentCost) * 0;
    let gainedPP = money < 1000000 ? progress : tier + 1 + (money - currentCost) / (nextCost - currentCost);
    let ppBonus = 1 + (PU[0].level * PU[0].power);
    return gainedPP * ppBonus;
}
function prestige(){
    let gainedPP = calculatePP();
    if(money < nextPPcost) return;
    PP += gainedPP;
    money = 0;
    base = 1 + PU[1].level * PU[1].power;
    multiplier = Math.pow(1 + PU[2].level, PU[2].power);
    exponencial = 1;
    upgrades.forEach(upgrade => {
        upgrade.level = 0;
        if(upgrade.type === "base")upgrade.cost = upgrade.name === "Better Base" ? 10 : 250;
        if(upgrade.type === "multiplier")upgrade.cost = 50;
        if(upgrade.name === "Exponencial gives more")upgrade.cost = 500;
        if(upgrade.name === "THE CRASIEST EXPONENCIAL BOOST")upgrade.cost = 1500;
    });
    renderUpgrades();
    renderPU();
}
function buyPrestigeUpgrade(id){
    let up = PU[id];
    if(PP < up.cost || up.level >= up.max) return;
    PP -= up.cost;
    up.level++;
    up.cost = Math.ceil(up.cost * 2);
    if(id === 1) base += up.power;
    if(id === 2) multiplier *= (1 + up.power);
    renderPU();
}
function renderPU(){
    let container = document.getElementById("PU");
    container.innerHTML = "";
    PU.forEach((up,id) => {
        let button = document.createElement("button");
        button.textContent = 
            up.level >= up.max
                ? `${up.name} | MAX LEVEL`
                : `${up.name} | Cost: ${up.cost} PP | level: ${up.level}/${up.max}`;
        button.onclick = () => buyPrestigeUpgrade(id);
        container.appendChild(button);
    });
}
function renderUpgrades(){
    let container = document.getElementById("Upgrades");
    container.innerHTML = "";
    upgrades.forEach((upgrade, id) => {
        let button = document.createElement("button");
        button.textContent = 
            upgrade.level >= upgrade.max
                ?`${upgrade.name} | MAX LEVEL`
                :`${upgrade.name} | Cost: ${formatNumber(upgrade.cost)} | Level ${upgrade.level}/${upgrade.max}`;
        button.onclick = function(){
            buyUpgrade(id);
        };
        container.appendChild(button);
    });
}
let lastUpdate = Date.now();
function update(){
    let now = Date.now();
    let delta = (now - lastUpdate) / 1000;
    lastUpdate = now;
    let rate = (base * multiplier) ** exponencial;
    let MPS = rate;
    money += rate * delta;
    document.getElementById('Money').textContent = 'Money: ' + formatNumber(money);
    document.getElementById('Mps').textContent = 'MPS: ' + formatNumber(MPS);
    document.getElementById('PP').textContent = 'PP: ' + formatNumber(PP);
    document.getElementById('PrestigeButton').textContent = 'PESTIGE: +' + formatNumber(calculatePP()) + 'PP';
}
function saveGame(){
    const save ={
        money,PP,base,multiplier,exponencial,
        upgrades:upgrades.map(u=>({level:u.level,cost:u.cost})),
        PU:PU.map(u=>({level:u.level,cost:u.cost}))
    };
    localStorage.setItem("syriusSave",JSON.stringify(save));
}
function loadGame(){
    const raw = localStorage.getItem("syriusSave");
    if(!raw) return;
    try{
        const save = JSON.parse(raw);
        money = save.money ?? 0;
        PP = save.PP ?? 0;
        base = save.base ?? 1;
        multiplier = save.multiplier ?? 1;
        exponencial = save.exponencial ?? 1;
        save.upgrades?.forEach((u,i)=>{if(upgrades[i]){upgrades[i].level = u.level;upgrades[i].cost = u.cost;}});
        save.PU?.forEach((u,i)=>{if(PU[i]){PU[i].level = u.level;PU[i].cost = u.cost;}});
        renderUpgrades();
        renderPU();
    }catch(error){
        console.error("Save loading failed: ",error)
    }
}
renderPU();
renderUpgrades();
setInterval(update,100);