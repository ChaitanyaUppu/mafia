const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { assignRoles } = require('./gameEngine');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));
const activeRooms = new Map();

// --- HELPER FUNCTIONS ---
function getAlivePlayers(room) {
    return room.players.filter(p => p.isAlive);
}

function checkWinCondition(roomCode, room) {
    const alive = getAlivePlayers(room);
    const aliveMafia = alive.filter(p => p.role === 'Mafia').length;
    const aliveVillagers = alive.length - aliveMafia;

    if (aliveMafia === 0) return 'Villagers';
    if (aliveMafia >= aliveVillagers) return 'Mafia';
    return null;
}

function endGame(roomCode, room, winner) {
    room.phase = 'GAME_OVER';
    io.to(roomCode).emit('gameOver', { winner, players: room.players });
}

function getPluralityVote(votesObj) {
    const counts = {};
    let maxVotes = 0;
    let target = null;
    let tie = false;

    for (let voterId in votesObj) {
        const vote = votesObj[voterId];
        counts[vote] = (counts[vote] || 0) + 1;
        if (counts[vote] > maxVotes) {
            maxVotes = counts[vote];
            target = vote;
            tie = false;
        } else if (counts[vote] === maxVotes) {
            tie = true;
        }
    }
    return tie ? null : target;
}

// --- SOCKET CONNECTION ---
io.on('connection', (socket) => {
    
    socket.on('createRoom', ({ playerName, settings }) => {
        const roomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
        activeRooms.set(roomCode, {
            hostId: socket.id,
            settings: settings,
            phase: 'LOBBY',
            players: [{ id: socket.id, name: playerName, role: null, isAlive: true }],
            nightActions: { mafiaVotes: {}, doctorTarget: null, detectiveTarget: null },
            dayVotes: {}
        });
        socket.join(roomCode);
        socket.emit('roomCreated', { roomCode, playerName });
    });

    socket.on('joinRoom', ({ playerName, roomCode }) => {
        const room = activeRooms.get(roomCode.toUpperCase());
        if (!room || room.phase !== 'LOBBY') return socket.emit('error', 'Cannot join room.');
        
        room.players.push({ id: socket.id, name: playerName, role: null, isAlive: true });
        socket.join(roomCode.toUpperCase());
        io.to(roomCode.toUpperCase()).emit('lobbyUpdate', room.players);
    });

    socket.on('startGame', (roomCode) => {
        const room = activeRooms.get(roomCode.toUpperCase());
        if (!room || room.hostId !== socket.id) return;

        room.players = assignRoles(room.players, room.settings);
        
        room.players.forEach(p => {
            const teammates = p.role === 'Mafia' ? room.players.filter(m => m.role === 'Mafia' && m.id !== p.id).map(m => m.name) : [];
            io.to(p.id).emit('gameStarted', { role: p.role, teammates });
            
            if (p.role === 'Mafia') {
                io.in(p.id).socketsJoin(`${roomCode.toUpperCase()}-mafia`);
            }
        });

        startNightPhase(roomCode, room);
    });

    socket.on('submitNightAction', ({ roomCode, action, targetId }) => {
        const room = activeRooms.get(roomCode);
        if (!room) return;
        const player = room.players.find(p => p.id === socket.id);
        if (room.phase !== 'NIGHT' || !player.isAlive) return;

        if (player.role === 'Mafia' && action === 'kill') room.nightActions.mafiaVotes[socket.id] = targetId;
        if (player.role === 'Doctor' && action === 'save') room.nightActions.doctorTarget = targetId;
        if (player.role === 'Detective' && action === 'check') room.nightActions.detectiveTarget = targetId;
    });

    socket.on('submitDayVote', ({ roomCode, targetId }) => {
        const room = activeRooms.get(roomCode);
        if (!room) return;
        const player = room.players.find(p => p.id === socket.id);
        if (room.phase !== 'DAY' || !player.isAlive) return;
        
        room.dayVotes[socket.id] = targetId;
    });

    socket.on('sendChat', ({ roomCode, message }) => {
        const room = activeRooms.get(roomCode);
        if (!room) return;
        const player = room.players.find(p => p.id === socket.id);
        
        if (!player.isAlive) return socket.emit('error', 'Dead players cannot chat.');

        if (room.phase === 'NIGHT' && player.role === 'Mafia') {
            io.to(`${roomCode}-mafia`).emit('chatMessage', { sender: player.name, message, channel: 'mafia' });
        } 
        else if (room.phase === 'DAY') {
            io.to(roomCode).emit('chatMessage', { sender: player.name, message, channel: 'public' });
        }
    });

    // --- PHASE MACHINE ---
    function startNightPhase(roomCode, room) {
        room.phase = 'NIGHT';
        room.nightActions = { mafiaVotes: {}, doctorTarget: null, detectiveTarget: null }; 
        
        io.to(roomCode).emit('phaseChange', { 
            phase: 'NIGHT', 
            narration: '🌙 Night has fallen. Mafia, coordinate your hit. Doctor & Detective, make your moves.', 
            duration: room.settings.nightSeconds,
            alivePlayers: getAlivePlayers(room)
        });

        setTimeout(() => resolveNight(roomCode, room), room.settings.nightSeconds * 1000);
    }

    function resolveNight(roomCode, room) {
        const killTargetId = getPluralityVote(room.nightActions.mafiaVotes);
        let killedPlayer = null;

        if (killTargetId && killTargetId !== room.nightActions.doctorTarget) {
            killedPlayer = room.players.find(p => p.id === killTargetId);
            if (killedPlayer) killedPlayer.isAlive = false;
        }

        if (room.nightActions.detectiveTarget) {
            const target = room.players.find(p => p.id === room.nightActions.detectiveTarget);
            const detective = room.players.find(p => p.role === 'Detective' && p.isAlive);
            if (target && detective) {
                io.to(detective.id).emit('detectiveResult', { name: target.name, isMafia: target.role === 'Mafia' });
            }
        }

        const winner = checkWinCondition(roomCode, room);
        if (winner) return endGame(roomCode, room, winner);

        startDayPhase(roomCode, room, killedPlayer);
    }

    function startDayPhase(roomCode, room, killedPlayer) {
        room.phase = 'DAY';
        room.dayVotes = {}; 
        
        const narration = killedPlayer 
            ? `🩸 The sun rises. We found ${killedPlayer.name} dead in the streets.` 
            : `☀️ The sun rises. Miraculously, no one died last night.`;

        io.to(roomCode).emit('phaseChange', { 
            phase: 'DAY', narration, duration: room.settings.daySeconds, alivePlayers: getAlivePlayers(room)
        });

        setTimeout(() => resolveDay(roomCode, room), room.settings.daySeconds * 1000);
    }

    function resolveDay(roomCode, room) {
        const eliminatedId = getPluralityVote(room.dayVotes);
        let eliminatedPlayer = null;

        if (eliminatedId && eliminatedId !== 'skip') {
            eliminatedPlayer = room.players.find(p => p.id === eliminatedId);
            if (eliminatedPlayer) eliminatedPlayer.isAlive = false;
        }

        const winner = checkWinCondition(roomCode, room);
        if (winner) return endGame(roomCode, room, winner);

        io.to(roomCode).emit('dayResolution', { 
            eliminated: eliminatedPlayer ? { name: eliminatedPlayer.name, role: eliminatedPlayer.role } : null 
        });

        setTimeout(() => startNightPhase(roomCode, room), 5000);
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));