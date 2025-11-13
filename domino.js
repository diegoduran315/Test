// Clase para representar una ficha de dominó
class DominoTile {
    constructor(top, bottom) {
        this.top = top;
        this.bottom = bottom;
        this.id = `${top}-${bottom}`;
    }

    getValue() {
        return this.top + this.bottom;
    }

    isDouble() {
        return this.top === this.bottom;
    }

    canConnect(value) {
        return this.top === value || this.bottom === value;
    }
}

// Clase principal del juego
class DominoGame {
    constructor() {
        this.tiles = [];
        this.playerTiles = [];
        this.opponentTiles = [];
        this.board = [];
        this.currentTurn = 'player';
        this.gameOver = false;
        this.consecutivePasses = 0;

        this.initializeElements();
        this.attachEventListeners();
        this.startNewGame();
    }

    initializeElements() {
        this.playerTilesElement = document.getElementById('player-tiles');
        this.opponentTilesElement = document.getElementById('opponent-tiles');
        this.gameBoardElement = document.getElementById('game-board');
        this.turnIndicatorElement = document.getElementById('turn-indicator');
        this.playerCountElement = document.getElementById('player-count');
        this.opponentCountElement = document.getElementById('opponent-count');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.rulesBtn = document.getElementById('rules-btn');
        this.rulesModal = document.getElementById('rules-modal');
        this.resultModal = document.getElementById('result-modal');
        this.passBtn = document.getElementById('pass-btn');
        this.playAgainBtn = document.getElementById('play-again-btn');
    }

    attachEventListeners() {
        this.newGameBtn.addEventListener('click', () => this.startNewGame());
        this.playAgainBtn.addEventListener('click', () => {
            this.resultModal.classList.remove('show');
            this.startNewGame();
        });

        this.rulesBtn.addEventListener('click', () => {
            this.rulesModal.classList.add('show');
        });

        this.passBtn.addEventListener('click', () => this.passTurn());

        const closeButtons = document.querySelectorAll('.close');
        closeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.remove('show');
            });
        });

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
            }
        });
    }

    // Crear el conjunto completo de fichas de dominó (0-0 hasta 6-6)
    createTiles() {
        const tiles = [];
        for (let i = 0; i <= 6; i++) {
            for (let j = i; j <= 6; j++) {
                tiles.push(new DominoTile(i, j));
            }
        }
        return tiles;
    }

    // Mezclar el array de fichas
    shuffleTiles(tiles) {
        const shuffled = [...tiles];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    // Iniciar un nuevo juego
    startNewGame() {
        this.gameOver = false;
        this.consecutivePasses = 0;
        this.board = [];
        this.tiles = this.shuffleTiles(this.createTiles());

        // Repartir 7 fichas a cada jugador
        this.playerTiles = this.tiles.slice(0, 7);
        this.opponentTiles = this.tiles.slice(7, 14);

        // Determinar quién empieza (el que tiene el doble más alto)
        const playerHighestDouble = this.getHighestDouble(this.playerTiles);
        const opponentHighestDouble = this.getHighestDouble(this.opponentTiles);

        if (playerHighestDouble && (!opponentHighestDouble || playerHighestDouble.top > opponentHighestDouble.top)) {
            this.currentTurn = 'player';
            this.board.push(playerHighestDouble);
            this.playerTiles = this.playerTiles.filter(t => t.id !== playerHighestDouble.id);
        } else if (opponentHighestDouble) {
            this.currentTurn = 'opponent';
            this.board.push(opponentHighestDouble);
            this.opponentTiles = this.opponentTiles.filter(t => t.id !== opponentHighestDouble.id);
        } else {
            // Si nadie tiene dobles, empieza el jugador con la ficha de mayor valor
            const playerHighest = this.getHighestTile(this.playerTiles);
            this.currentTurn = 'player';
            this.board.push(playerHighest);
            this.playerTiles = this.playerTiles.filter(t => t.id !== playerHighest.id);
        }

        this.render();

        if (this.currentTurn === 'opponent') {
            setTimeout(() => this.opponentPlay(), 1000);
        }
    }

    getHighestDouble(tiles) {
        const doubles = tiles.filter(t => t.isDouble());
        if (doubles.length === 0) return null;
        return doubles.reduce((max, tile) => tile.top > max.top ? tile : max);
    }

    getHighestTile(tiles) {
        return tiles.reduce((max, tile) => tile.getValue() > max.getValue() ? tile : max);
    }

    // Renderizar todo el juego
    render() {
        this.renderPlayerTiles();
        this.renderOpponentTiles();
        this.renderBoard();
        this.updateTurnIndicator();
        this.updateCounts();
    }

    // Renderizar las fichas del jugador
    renderPlayerTiles() {
        this.playerTilesElement.innerHTML = '';
        this.playerTiles.forEach(tile => {
            const tileElement = this.createTileElement(tile, false);

            if (this.currentTurn === 'player' && !this.gameOver) {
                if (this.canPlayTile(tile)) {
                    tileElement.classList.add('selectable');
                    tileElement.addEventListener('click', () => this.playerPlayTile(tile));
                }
            }

            this.playerTilesElement.appendChild(tileElement);
        });
    }

    // Renderizar las fichas del oponente (boca abajo)
    renderOpponentTiles() {
        this.opponentTilesElement.innerHTML = '';
        this.opponentTiles.forEach(() => {
            const tileElement = document.createElement('div');
            tileElement.className = 'domino-tile hidden';
            this.opponentTilesElement.appendChild(tileElement);
        });
    }

    // Renderizar el tablero
    renderBoard() {
        this.gameBoardElement.innerHTML = '';
        this.board.forEach((tile, index) => {
            const tileElement = this.createTileElement(tile, true);
            // Alternar orientación para fichas dobles
            if (tile.isDouble() && index > 0) {
                tileElement.classList.add('horizontal');
            }
            this.gameBoardElement.appendChild(tileElement);
        });
    }

    // Crear el elemento HTML de una ficha
    createTileElement(tile, onBoard = false) {
        const tileElement = document.createElement('div');
        tileElement.className = 'domino-tile';
        tileElement.dataset.tileId = tile.id;

        const topHalf = document.createElement('div');
        topHalf.className = 'domino-half';
        this.addDots(topHalf, tile.top);

        const bottomHalf = document.createElement('div');
        bottomHalf.className = 'domino-half';
        this.addDots(bottomHalf, tile.bottom);

        tileElement.appendChild(topHalf);
        tileElement.appendChild(bottomHalf);

        return tileElement;
    }

    // Añadir puntos a una mitad de la ficha
    addDots(element, value) {
        if (value === 0) return;

        element.classList.add(`dots-${value}`);
        for (let i = 0; i < value; i++) {
            const dot = document.createElement('div');
            dot.className = 'dot';
            element.appendChild(dot);
        }
    }

    // Verificar si una ficha puede ser jugada
    canPlayTile(tile) {
        if (this.board.length === 0) return true;

        const leftValue = this.board[0].top;
        const rightValue = this.board[this.board.length - 1].bottom;

        return tile.canConnect(leftValue) || tile.canConnect(rightValue);
    }

    // Obtener las posiciones válidas donde se puede jugar una ficha
    getValidPositions(tile) {
        const positions = [];

        if (this.board.length === 0) {
            positions.push('start');
            return positions;
        }

        const leftValue = this.board[0].top;
        const rightValue = this.board[this.board.length - 1].bottom;

        if (tile.canConnect(leftValue)) {
            positions.push('left');
        }
        if (tile.canConnect(rightValue)) {
            positions.push('right');
        }

        return positions;
    }

    // El jugador juega una ficha
    playerPlayTile(tile) {
        if (this.currentTurn !== 'player' || this.gameOver) return;

        const positions = this.getValidPositions(tile);
        if (positions.length === 0) return;

        // Si solo hay una posición válida, jugar ahí
        if (positions.length === 1) {
            this.playTile(tile, positions[0], 'player');
        } else {
            // Si hay dos posiciones, preguntar al jugador
            this.askPlayerPosition(tile, positions);
        }
    }

    // Preguntar al jugador dónde quiere jugar la ficha
    askPlayerPosition(tile, positions) {
        const position = confirm('¿Jugar en el extremo derecho? (Cancelar para jugar a la izquierda)') ? 'right' : 'left';
        this.playTile(tile, position, 'player');
    }

    // Jugar una ficha en el tablero
    playTile(tile, position, player) {
        const leftValue = this.board.length > 0 ? this.board[0].top : null;
        const rightValue = this.board.length > 0 ? this.board[this.board.length - 1].bottom : null;

        let playedTile = new DominoTile(tile.top, tile.bottom);

        if (position === 'left') {
            // Ajustar orientación para que coincida con el extremo izquierdo
            if (playedTile.bottom === leftValue) {
                // La ficha ya está en la orientación correcta
            } else if (playedTile.top === leftValue) {
                // Invertir la ficha
                playedTile = new DominoTile(playedTile.bottom, playedTile.top);
            }
            this.board.unshift(playedTile);
        } else if (position === 'right') {
            // Ajustar orientación para que coincida con el extremo derecho
            if (playedTile.top === rightValue) {
                // La ficha ya está en la orientación correcta
            } else if (playedTile.bottom === rightValue) {
                // Invertir la ficha
                playedTile = new DominoTile(playedTile.bottom, playedTile.top);
            }
            this.board.push(playedTile);
        } else {
            // Primera ficha
            this.board.push(playedTile);
        }

        // Eliminar la ficha de la mano del jugador
        if (player === 'player') {
            this.playerTiles = this.playerTiles.filter(t => t.id !== tile.id);
        } else {
            this.opponentTiles = this.opponentTiles.filter(t => t.id !== tile.id);
        }

        this.consecutivePasses = 0;
        this.render();

        // Verificar si el jugador ganó
        if (this.checkWin(player)) {
            return;
        }

        // Cambiar turno
        this.switchTurn();
    }

    // Cambiar turno
    switchTurn() {
        this.currentTurn = this.currentTurn === 'player' ? 'opponent' : 'player';
        this.render();

        if (this.currentTurn === 'opponent') {
            setTimeout(() => this.opponentPlay(), 1500);
        } else {
            // Verificar si el jugador puede jugar
            if (!this.hasValidMove('player')) {
                this.passBtn.style.display = 'block';
            } else {
                this.passBtn.style.display = 'none';
            }
        }
    }

    // Verificar si un jugador tiene movimientos válidos
    hasValidMove(player) {
        const tiles = player === 'player' ? this.playerTiles : this.opponentTiles;
        return tiles.some(tile => this.canPlayTile(tile));
    }

    // Pasar turno
    passTurn() {
        this.consecutivePasses++;

        if (this.consecutivePasses >= 2) {
            // Ambos jugadores pasaron, el juego termina
            this.endGameByBlocking();
            return;
        }

        this.passBtn.style.display = 'none';
        this.switchTurn();
    }

    // Juego del oponente (IA)
    opponentPlay() {
        if (this.gameOver) return;

        // Verificar si el oponente puede jugar
        if (!this.hasValidMove('opponent')) {
            this.consecutivePasses++;

            if (this.consecutivePasses >= 2) {
                this.endGameByBlocking();
                return;
            }

            setTimeout(() => this.switchTurn(), 1000);
            return;
        }

        // Estrategia simple: jugar la ficha de mayor valor que pueda
        const playableTiles = this.opponentTiles.filter(tile => this.canPlayTile(tile));

        if (playableTiles.length === 0) {
            this.consecutivePasses++;
            if (this.consecutivePasses >= 2) {
                this.endGameByBlocking();
                return;
            }
            setTimeout(() => this.switchTurn(), 1000);
            return;
        }

        // Seleccionar la ficha de mayor valor
        const selectedTile = playableTiles.reduce((max, tile) =>
            tile.getValue() > max.getValue() ? tile : max
        );

        const positions = this.getValidPositions(selectedTile);
        const position = positions[Math.floor(Math.random() * positions.length)];

        setTimeout(() => {
            this.playTile(selectedTile, position, 'opponent');
        }, 1000);
    }

    // Verificar si un jugador ganó
    checkWin(player) {
        const playerName = player === 'player' ? 'Jugador' : 'Oponente';
        const tiles = player === 'player' ? this.playerTiles : this.opponentTiles;

        if (tiles.length === 0) {
            this.gameOver = true;
            this.showResult(player === 'player' ? '¡Has ganado! 🎉' : 'El oponente ganó 😔');
            return true;
        }

        return false;
    }

    // Terminar el juego por bloqueo (ningún jugador puede mover)
    endGameByBlocking() {
        this.gameOver = true;

        const playerScore = this.playerTiles.reduce((sum, tile) => sum + tile.getValue(), 0);
        const opponentScore = this.opponentTiles.reduce((sum, tile) => sum + tile.getValue(), 0);

        if (playerScore < opponentScore) {
            this.showResult('¡Has ganado por puntos! 🎉');
        } else if (opponentScore < playerScore) {
            this.showResult('El oponente ganó por puntos 😔');
        } else {
            this.showResult('¡Empate! 🤝');
        }
    }

    // Mostrar resultado del juego
    showResult(message) {
        const resultMessage = document.getElementById('result-message');
        resultMessage.textContent = message;

        if (message.includes('ganado')) {
            resultMessage.classList.add('celebrate');
            setTimeout(() => resultMessage.classList.remove('celebrate'), 1500);
        }

        this.resultModal.classList.add('show');
    }

    // Actualizar indicador de turno
    updateTurnIndicator() {
        if (this.currentTurn === 'player') {
            this.turnIndicatorElement.textContent = '🎯 Tu turno';
            this.turnIndicatorElement.classList.remove('opponent-turn');
        } else {
            this.turnIndicatorElement.textContent = '⏳ Turno del oponente';
            this.turnIndicatorElement.classList.add('opponent-turn');
        }
    }

    // Actualizar contadores de fichas
    updateCounts() {
        this.playerCountElement.textContent = this.playerTiles.length;
        this.opponentCountElement.textContent = this.opponentTiles.length;
    }
}

// Inicializar el juego cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new DominoGame();
});
