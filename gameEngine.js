// Fisher-Yates shuffle algorithm
function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

function assignRoles(players, settings) {
    const playerCount = players.length;
    
    // Default rule: 1 Mafia per 3.5 players (minimum 1)
    const mafiaCount = Math.max(1, Math.floor(playerCount / 3.5));
    const doctorCount = 1;
    const detectiveCount = 1;
    
    let roles = [];
    for (let i = 0; i < mafiaCount; i++) roles.push('Mafia');
    for (let i = 0; i < doctorCount; i++) roles.push('Doctor');
    for (let i = 0; i < detectiveCount; i++) roles.push('Detective');
    
    while (roles.length < playerCount) {
        roles.push('Villager');
    }

    roles = shuffle(roles);

    players.forEach((player, index) => {
        player.role = roles[index];
        player.isAlive = true;
    });

    return players;
}

module.exports = { assignRoles };