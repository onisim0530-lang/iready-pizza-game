let appState = {
    funds: 50.00,
    day: 1,
    inventory: { cheese: 10 },
    setPrices: { cheese: 4.00 },
    activeOrder: { cheeseRequired: 4, labelText: "" },
    currentPizzaToppings: 0,
    registerBuffer: "",
    dailySales: 0
};

function updateViewports() {
    document.getElementById('count-cheese').innerText = appState.inventory.cheese;
    document.getElementById('reg-funds').innerText = appState.funds.toFixed(2);
    document.getElementById('reg-day').innerText = appState.day;
    document.getElementById('reg-buffer').innerText = appState.registerBuffer || "0.00";
}

function goToScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
}

function buyItem(type, quantity, price) {
    if (appState.funds >= price) {
        appState.funds -= price;
        appState.inventory[type] += quantity;
        alert(`Acquired bulk pack of ${quantity} units!`);
        updateViewports();
    } else {
        alert("Insufficient capital!");
    }
}

function updatePriceSlider() {
    let val = parseFloat(document.getElementById('price-cheese').value);
    appState.setPrices.cheese = val;
    document.getElementById('val-cheese').innerText = val.toFixed(2);
}

function startDayLoop() {
    appState.dailySales = 0;
    resetPizzaSurface();
    appState.registerBuffer = "";
    goToScreen('screen-shop');
    generateFractionOrder();
    updateViewports();
}

function generateFractionOrder() {
    // Replicating real i-Ready fraction-based text orders
    const variations = [
        { count: 4, text: "May I have a plain pizza covered with exactly 4 portions of cheese?" },
        { count: 6, text: "I need a pizza containing 6 portions of melted cheese!" }
    ];
    let selected = variations[Math.floor(Math.random() * variations.length)];
    appState.activeOrder.cheeseRequired = selected.count;
    document.getElementById('order-bubble').innerText = selected.text;
}

function dropTopping(type) {
    if (appState.inventory[type] <= 0) {
        alert("Out of stock! Purchase ingredients at the market stage next round.");
        return;
    }
    appState.inventory[type]--;
    appState.currentPizzaToppings++;

    // Calculate a scatter pattern using geometry to keep elements within the crust
    const parentNode = document.getElementById('topping-layer');
    const node = document.createElement('div');
    node.className = "topping-element";

    const radiusLimit = 65; 
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.sqrt(Math.random()) * radiusLimit;
    
    // Map offsets relative to the center origin point
    const coordinateX = 110 + Math.cos(angle) * distance;
    const coordinateY = 110 + Math.sin(angle) * distance;

    node.style.left = `${coordinateX}px`;
    node.style.top = `${coordinateY}px`;
    parentNode.appendChild(node);
    updateViewports();
}

function resetPizzaSurface() {
    appState.currentPizzaToppings = 0;
    document.getElementById('topping-layer').innerHTML = "";
}

function typeNum(char) {
    if (char === 'C') {
        appState.registerBuffer = "";
    } else {
        if (appState.registerBuffer.length < 5) appState.registerBuffer += char;
    }
    updateViewports();
}

function verifyRegisterSubmission() {
    const chargedValue = parseFloat(appState.registerBuffer);
    const targetPrice = appState.setPrices.cheese;
    const isRecipeCorrect = (appState.currentPizzaToppings === appState.activeOrder.cheeseRequired);
    const isBillingCorrect = (chargedValue === targetPrice);

    if (!isRecipeCorrect) {
        alert("Mismatched Recipe! The topping counts do not match what the customer requested.");
    } else if (isNaN(chargedValue) || !isBillingCorrect) {
        alert(`Mismatched Billing Total! You keyed in $${chargedValue || 0}, but your set menu configuration is $${targetPrice.toFixed(2)}.`);
    } else {
        appState.funds += chargedValue;
        appState.dailySales += chargedValue;
        alert(`Perfect Transaction! $+${chargedValue.toFixed(2)} added to vault.`);
    }

    // Advance to end of day statistics screen
    document.getElementById('fin-rev').innerText = appState.dailySales.toFixed(2);
    document.getElementById('fin-wallet').innerText = appState.funds.toFixed(2);
    goToScreen('screen-ledger');
}

function advanceToNextDay() {
    appState.day++;
    goToScreen('screen-market');
    updateViewports();
}

// Initial UI Configuration
updateViewports();
