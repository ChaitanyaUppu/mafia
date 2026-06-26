/*const socket = io();
let currentRoomCode = '';
let myId = '';
let myRole = '';
let timerInterval;

const views = {
    landing: document.getElementById('landing-screen'),
    lobby: document.getElementById('lobby-screen'),
    game: document.getElementById('game-screen')
};

function switchView(viewName) {
    Object.values(views).forEach(v => {
        v.classList.remove('active');
        setTimeout(() => v.classList.add('hidden'), 300); 
    });
    
    setTimeout(() => {
        views[viewName].classList.remove('hidden');
        setTimeout(() => views[viewName].classList.add('active'), 50);
    }, 300);
}

socket.on('connect', () => { myId = socket.id; });

document.getElementById('btn-create').addEventListener('click', () => {
    const name = document.getElementById('playerName').value;
    if (!name) return alert('Enter your alias.');
    
    const nightSecs = parseInt(document.getElementById('nightTime').value) || 30;
    const daySecs = parseInt(document.getElementById('dayTime').value) || 60;

    socket.emit('createRoom', { 
        playerName: name, 
        settings: { nightSeconds: nightSecs, daySeconds: daySecs } 
    });
});

document.getElementById('btn-join').addEventListener('click', () => {
    const name = document.getElementById('playerName').value;
    const code = document.getElementById('roomCodeInput').value;
    if (!name || !code) return alert('Enter alias and room code.');
    socket.emit('joinRoom', { playerName: name, roomCode: code });
});

socket.on('roomCreated', ({ roomCode }) => {
    currentRoomCode = roomCode;
    document.getElementById('display-room-code').innerText = roomCode;
    document.getElementById('btn-start').classList.remove('hidden');
    switchView('lobby');
});

socket.on('lobbyUpdate', (players) => {
    if (!currentRoomCode) currentRoomCode = document.getElementById('roomCodeInput').value.toUpperCase();
    document.getElementById('display-room-code').innerText = currentRoomCode;
    
    document.getElementById('player-count').innerText = players.length;
    document.getElementById('player-list').innerHTML = players.map(p => `<li>${p.name}</li>`).join('');
    switchView('lobby');
});

document.getElementById('btn-start').addEventListener('click', () => {
    socket.emit('startGame', currentRoomCode);
});

socket.on('gameStarted', ({ role, teammates }) => {
    myRole = role;
    let msg = `ROLE: ${role}`;
    if (teammates.length > 0) msg += ` | SYNDICATE: ${teammates.join(', ')}`;
    document.getElementById('role-display').innerText = msg;
    
    if(role === 'Mafia') {
        document.getElementById('mafia-chat-container').classList.remove('hidden');
    }
});

socket.on('phaseChange', ({ phase, narration, duration, alivePlayers }) => {
    switchView('game');
    document.getElementById('narration').innerText = narration;
    
    const publicChat = document.getElementById('chat-box');
    publicChat.innerHTML += `<div style="color:#E50914; text-align:center; margin:15px 0;"><strong>--- ${phase} PHASE ---</strong></div>`;
    publicChat.scrollTop = publicChat.scrollHeight;
    
    let timeLeft = duration;
    clearInterval(timerInterval);
    document.getElementById('timer').innerText = timeLeft;
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('timer').innerText = timeLeft;
        if (timeLeft <= 0) clearInterval(timerInterval);
    }, 1000);

    const actionPanel = document.getElementById('action-panel');
    actionPanel.innerHTML = ''; 

    alivePlayers.forEach(p => {
        if (p.id === myId) return; 
        
        const btn = document.createElement('button');
        btn.innerText = `Target ${p.name}`;
        
        btn.onclick = () => {
            if (phase === 'NIGHT') {
                let action = myRole === 'Mafia' ? 'kill' : (myRole === 'Doctor' ? 'save' : (myRole === 'Detective' ? 'check' : null));
                if (action) {
                    socket.emit('submitNightAction', { roomCode: currentRoomCode, action, targetId: p.id });
                    actionPanel.innerHTML = '<p>Orders submitted. Awaiting dawn...</p>';
                }
            } else if (phase === 'DAY') {
                socket.emit('submitDayVote', { roomCode: currentRoomCode, targetId: p.id });
                actionPanel.innerHTML = '<p>Vote cast. Awaiting tribunal...</p>';
            }
        };
        actionPanel.appendChild(btn);
    });

    if (phase === 'DAY') {
        const skipBtn = document.createElement('button');
        skipBtn.innerText = "skip vote";
        skipBtn.style.backgroundColor = '#333';
        skipBtn.onclick = () => {
            socket.emit('submitDayVote', { roomCode: currentRoomCode, targetId: 'skip' });
            actionPanel.innerHTML = '<p>You chose to abstain.</p>';
        };
        actionPanel.appendChild(skipBtn);
    }
});

socket.on('detectiveResult', ({ name, isMafia }) => {
    alert(`🔍 INTEL: ${name} is ${isMafia ? 'MAFIA' : 'CLEAN'}`);
});

socket.on('dayResolution', ({ eliminated }) => {
    if (eliminated) {
        document.getElementById('narration').innerText = `The town executed ${eliminated.name}. They were a ${eliminated.role}.`;
    } else {
        document.getElementById('narration').innerText = `The tribunal could not reach a verdict. No one died.`;
    }
    document.getElementById('action-panel').innerHTML = ''; 
});

socket.on('gameOver', ({ winner, players }) => {
    clearInterval(timerInterval);
    document.getElementById('narration').innerText = `SIMULATION ENDED. ${winner.toUpperCase()} WIN.`;
    document.getElementById('timer').innerText = '--';
    
    document.getElementById('action-panel').innerHTML = players.map(p => 
        `<div style="margin: 5px; padding: 15px; background: #181818; border-radius: 4px; border-left: 4px solid #E50914;">
            <strong>${p.name}</strong> was a ${p.role}
        </div>`
    ).join('');
});

function sendMessage() {
    const input = document.getElementById('chat-input');
    if (input.value.trim() !== '') {
        socket.emit('sendChat', { roomCode: currentRoomCode, message: input.value });
        input.value = '';
    }
}

document.getElementById('btn-send-chat').addEventListener('click', sendMessage);
document.getElementById('chat-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

socket.on('chatMessage', ({ sender, message, channel }) => {
    const chatBox = channel === 'mafia' ? document.getElementById('mafia-chat-box') : document.getElementById('chat-box');
    chatBox.innerHTML += `<div><strong>${sender}:</strong> ${message}</div>`;
    chatBox.scrollTop = chatBox.scrollHeight; 
});

socket.on('error', (msg) => {
    alert(msg);
});

*/
const socket = io();
let currentRoomCode = '';
let myId = '';
let myRole = '';
let timerInterval;

const views = {
    landing: document.getElementById('landing-screen'),
    lobby: document.getElementById('lobby-screen'),
    game: document.getElementById('game-screen')
};

function switchView(viewName) {
    Object.values(views).forEach(v => {
        v.classList.remove('active');
        setTimeout(() => v.classList.add('hidden'), 300); 
    });
    
    setTimeout(() => {
        views[viewName].classList.remove('hidden');
        setTimeout(() => views[viewName].classList.add('active'), 50);
    }, 300);
}

socket.on('connect', () => { myId = socket.id; });

document.getElementById('btn-create').addEventListener('click', () => {
    const name = document.getElementById('playerName').value;
    if (!name) return alert('Enter your alias.');
    
    const nightSecs = parseInt(document.getElementById('nightTime').value) || 30;
    const daySecs = parseInt(document.getElementById('dayTime').value) || 60;

    socket.emit('createRoom', { 
        playerName: name, 
        settings: { nightSeconds: nightSecs, daySeconds: daySecs } 
    });
});

document.getElementById('btn-join').addEventListener('click', () => {
    const name = document.getElementById('playerName').value;
    const code = document.getElementById('roomCodeInput').value;
    if (!name || !code) return alert('Enter alias and room code.');
    socket.emit('joinRoom', { playerName: name, roomCode: code });
});

socket.on('roomCreated', ({ roomCode }) => {
    currentRoomCode = roomCode;
    document.getElementById('display-room-code').innerText = roomCode;
    document.getElementById('btn-start').classList.remove('hidden');
    switchView('lobby');
});

socket.on('lobbyUpdate', (players) => {
    if (!currentRoomCode) currentRoomCode = document.getElementById('roomCodeInput').value.toUpperCase();
    document.getElementById('display-room-code').innerText = currentRoomCode;
    
    document.getElementById('player-count').innerText = players.length;
    document.getElementById('player-list').innerHTML = players.map(p => `<li>${p.name}</li>`).join('');
    switchView('lobby');
});

document.getElementById('btn-start').addEventListener('click', () => {
    socket.emit('startGame', currentRoomCode);
});

socket.on('gameStarted', ({ role, teammates }) => {
    myRole = role;
    let msg = `ROLE: ${role}`;
    if (teammates.length > 0) msg += ` | SYNDICATE: ${teammates.join(', ')}`;
    document.getElementById('role-display').innerText = msg;
    
    if(role === 'Mafia') {
        document.getElementById('mafia-chat-container').classList.remove('hidden');
    }
});

socket.on('phaseChange', ({ phase, narration, duration, alivePlayers }) => {
    switchView('game');
    document.getElementById('narration').innerText = narration;
    
    const publicChat = document.getElementById('chat-box');
    publicChat.innerHTML += `<div style="color:#E50914; text-align:center; margin:15px 0;"><strong>--- ${phase} PHASE ---</strong></div>`;
    publicChat.scrollTop = publicChat.scrollHeight;
    
    let timeLeft = duration;
    clearInterval(timerInterval);
    document.getElementById('timer').innerText = timeLeft;
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('timer').innerText = timeLeft;
        if (timeLeft <= 0) clearInterval(timerInterval);
    }, 1000);

    const actionPanel = document.getElementById('action-panel');
    actionPanel.innerHTML = ''; 

    alivePlayers.forEach(p => {
        // Prevent targeting yourself, UNLESS you are the Doctor during the Night
        if (p.id === myId && !(phase === 'NIGHT' && myRole === 'Doctor')) {
            return; 
        }
        
        const btn = document.createElement('button');
        
        // Give the Doctor a clear green button for self-saving
        if (p.id === myId) {
            btn.innerText = `Protect Yourself`;
            btn.style.backgroundColor = '#2ed573';
        } else {
            btn.innerText = `Target ${p.name}`;
        }
        
        btn.onclick = () => {
            if (phase === 'NIGHT') {
                let action = myRole === 'Mafia' ? 'kill' : (myRole === 'Doctor' ? 'save' : (myRole === 'Detective' ? 'check' : null));
                if (action) {
                    socket.emit('submitNightAction', { roomCode: currentRoomCode, action, targetId: p.id });
                    actionPanel.innerHTML = '<p>Orders submitted. Awaiting dawn...</p>';
                }
            } else if (phase === 'DAY') {
                socket.emit('submitDayVote', { roomCode: currentRoomCode, targetId: p.id });
                actionPanel.innerHTML = '<p>Vote cast. Awaiting tribunal...</p>';
            }
        };
        actionPanel.appendChild(btn);
    });

    if (phase === 'DAY') {
        const skipBtn = document.createElement('button');
        skipBtn.innerText = "skip vote";
        skipBtn.style.backgroundColor = '#333';
        skipBtn.onclick = () => {
            socket.emit('submitDayVote', { roomCode: currentRoomCode, targetId: 'skip' });
            actionPanel.innerHTML = '<p>You chose to abstain.</p>';
        };
        actionPanel.appendChild(skipBtn);
    }
});

socket.on('detectiveResult', ({ name, isMafia }) => {
    alert(`🔍 INTEL: ${name} is ${isMafia ? 'MAFIA' : 'CLEAN'}`);
});

socket.on('dayResolution', ({ eliminated }) => {
    if (eliminated) {
        document.getElementById('narration').innerText = `The town executed ${eliminated.name}. They were a ${eliminated.role}.`;
    } else {
        document.getElementById('narration').innerText = `The tribunal could not reach a verdict. No one died.`;
    }
    document.getElementById('action-panel').innerHTML = ''; 
});

socket.on('gameOver', ({ winner, players }) => {
    clearInterval(timerInterval);
    document.getElementById('narration').innerText = `SIMULATION ENDED. ${winner.toUpperCase()} WIN.`;
    document.getElementById('timer').innerText = '--';
    
    document.getElementById('action-panel').innerHTML = players.map(p => 
        `<div style="margin: 5px; padding: 15px; background: #181818; border-radius: 4px; border-left: 4px solid #E50914;">
            <strong>${p.name}</strong> was a ${p.role}
        </div>`
    ).join('');
});

function sendMessage() {
    const input = document.getElementById('chat-input');
    if (input.value.trim() !== '') {
        socket.emit('sendChat', { roomCode: currentRoomCode, message: input.value });
        input.value = '';
    }
}

document.getElementById('btn-send-chat').addEventListener('click', sendMessage);
document.getElementById('chat-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

socket.on('chatMessage', ({ sender, message, channel }) => {
    const chatBox = channel === 'mafia' ? document.getElementById('mafia-chat-box') : document.getElementById('chat-box');
    chatBox.innerHTML += `<div><strong>${sender}:</strong> ${message}</div>`;
    chatBox.scrollTop = chatBox.scrollHeight; 
});

socket.on('error', (msg) => {
    alert(msg);
});