import type { TSituation, MoveBundle, BoardIndex, PieceColour, BoardType, Piece } from "./Board";
import { startGame } from "./setups/startGame";

export const PIECE_SYMBOLS = {
    'WK': '♔', 'BK': '♚',
    'WR': '♖', 'BR': '♜',
    'WB': '♗', 'BB': '♝',
    'WN': '♘', 'BN': '♞',
    'WP': '♙', 'BP': '♟',
    'WQ': '♕', 'BQ': '♛',
};

const kingOffsets: Array<readonly [number, number]> = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
];
const bishopOffsets: Array<readonly [number, number]> = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
];
const rookOffsets: Array<readonly [number, number]> = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
];
const knightOffsets: Array<readonly [number, number]> = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
];


export const executeMove = (situation: TSituation, fromIndex: number, move: [BoardIndex, BoardIndex]): TSituation => {
    const row = Math.floor(fromIndex / 8) as BoardIndex;
    const col = fromIndex % 8 as BoardIndex;
    const newBoard = situation.board.map(l => [...l]) as BoardType;
    let rookHasMoved = { ...situation.rookHasMoved };
    let kingHasMoved = { ...situation.kingHasMoved };
    const piece = newBoard[row][col];
    if (piece[1] === 'R') {
        if (move[1] === 0 && piece[0] === 'W') {
            rookHasMoved = {...rookHasMoved, white: { ...rookHasMoved.white, left: true } };
        }
        else if (move[1] === 7 && piece[0] === 'W') {
            rookHasMoved = {...rookHasMoved, white: { ...rookHasMoved.white, right: true } };
        } else if (move[1] === 0 && piece[0] === 'B') {
            rookHasMoved = {...rookHasMoved, black: { ...rookHasMoved.black, left: true } };
        } else if (move[1] === 7 && piece[0] === 'B') {
            rookHasMoved = {...rookHasMoved, black: { ...rookHasMoved.black, right: true } };
        }
    }
    if (piece === 'WK') {
        kingHasMoved = {...kingHasMoved, white: true };
        // check if the king is castling
        if (move[1] - col < -1) { // castle left
            newBoard[row][3] = 'WR';
            newBoard[row][0] = '';
        } else if (move[1] - col > 1) { // casle right
            newBoard[row][5] = 'WR';
            newBoard[row][7] = '';
        }
    }
    else if (piece === 'BK') {
        kingHasMoved = {...kingHasMoved, black: true };
        if (move[1] - col < -1) { // casle right
            newBoard[row][3] = 'BR';
            newBoard[row][0] = '';
        } else if (move[1] - col > 1) { // casle left
            newBoard[row][5] = 'BR';
            newBoard[row][7] = '';
        }
    }
   else if (piece === 'WP') {
    // check for en-passant
        if ((move[1] - col === 1 || move[1] - col === -1) && row === 3 && situation.board[move[0]][move[1]] ===  '' && situation.board[move[0]+1 as BoardIndex][move[1]] === 'BP') {
            newBoard[move[0]+1 as BoardIndex][move[1]] = '';
        }
        if (move[0] === 0) { // check for promotion -- TODO: Implement knight promotion
            newBoard[move[0]][move[1]] = 'WQ';
        }
    }
    else if (piece === 'BP') {
    // check for en-passant
        if ((move[1] - col === 1 || move[1] - col === -1) && row === 4 && situation.board[move[0]][move[1]] ===  '' && situation.board[move[0]-1 as BoardIndex][move[1]] === 'WP') {
            newBoard[move[0]-1 as BoardIndex][move[1]] = '';
        }
        if (move[0] === 7) { // check for promotion -- TODO: Implement knight promotion
            newBoard[move[0]][move[1]] = 'BQ';
        }
    }
    newBoard[row][col] = '';
    newBoard[move[0]][move[1]] = piece;
    const newSituation = { ...situation,moveHistory: [...situation.moveHistory,[row,col,move[0],move[1]]], board: newBoard, rookHasMoved: rookHasMoved, kingHasMoved: kingHasMoved, toMove: situation.toMove === 'white' ? 'black' : 'white' } as TSituation;
    return newSituation;
}

// TODO is in check needs this more specific to the king l

export const isLocationInCheck = (situation: TSituation, row: BoardIndex, col: BoardIndex): boolean => {
    const { toMove, board } = situation;
    const pieceColourShort = toMove === 'white' ? 'W' : 'B';
    const enemyColourShort: PieceColour = pieceColourShort === 'W' ? 'B' : 'W'; // consider opponent's pieces

    const enemyKnight = enemyColourShort + 'N';
    for (const offset of knightOffsets) {
        const newRow = row + offset[0];
        const newCol = col + offset[1];
        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
            if (enemyKnight === board[newRow as BoardIndex][newCol as BoardIndex]) {
                return true;
            }
        }
    }
    const enemyBishop = enemyColourShort + 'B';
    const enemyQueen = enemyColourShort + 'Q';
    const enemyPawn = enemyColourShort + 'P';
    const enemyKing = enemyColourShort + 'K';
    for (const offset of bishopOffsets) {
        for (let mul = 1; mul < 7; mul++) {

            const newRow = row + offset[0] * mul;
            const newCol = col + offset[1] * mul;
            if (newRow < 0 || newRow >= 8 || newCol < 0 || newCol >= 8) {
                break;
            }
            const piece = board[newRow as BoardIndex][newCol as BoardIndex];
            if (piece === '') {
                continue;
            }
            if (piece[0] === pieceColourShort) {
                break;
            }
            if (enemyBishop === piece || enemyQueen === piece) {
                console.log(`enemyBishop: ${enemyBishop} or enemyQueen: ${enemyQueen} found at ${newRow}, ${newCol}`);
                return true;
            }
            if (mul === 1 && (enemyPawn === piece) && ((offset[1] === -1 && enemyColourShort === 'W') || (offset[1] === 1 && enemyColourShort === 'B'))) {
                console.log(`enemyPawn: ${enemyPawn} found at ${newRow}, ${newCol}`);
                return true;
            }
            if (mul === 1 && (enemyKing === piece)) {
                console.log(`enemyKing: ${enemyKing} found at ${newRow}, ${newCol}`);
                return true;
            }
            break; // it must be a harmless enemy piece
        }
    }
    const enemyRook = enemyColourShort + 'R';
    for (const offset of rookOffsets) {
        for (let mul = 1; mul < 7; mul++) {
            const newRow = row + offset[0] * mul;
            const newCol = col + offset[1] * mul;
            if (newRow < 0 || newRow >= 8 || newCol < 0 || newCol >= 8) {
                break;
            }
            const piece = board[newRow as BoardIndex][newCol as BoardIndex];
            if (piece === '') {
                continue;
            }
            if (piece[0] === pieceColourShort) {
                break;
            }
            if (enemyRook === piece || enemyQueen === piece) {
                console.log(`enemyRook: ${enemyRook} or enemyQueen: ${enemyQueen} found at ${newRow}, ${newCol}`);
                return true;
            }
            if (mul === 1 && (enemyKing === piece)) {
                console.log(`enemyKing: ${enemyKing} found at ${newRow}, ${newCol}`);
                return true;
            }
            break; // it must be a harmless enemy piece
        }
    }
    return false;
}

export const isInCheck = (situation: TSituation): boolean => {
    const { toMove, board } = situation;
    const pieceColourShort = toMove === 'white' ? 'W' : 'B';
    const king = pieceColourShort + 'K';

    let kingRow: BoardIndex = 0;
    let kingCol: BoardIndex = 0;
    // find the king
    for (let boardIndex = 0; boardIndex < 64; boardIndex++) {
        kingRow = Math.floor(boardIndex / 8) as BoardIndex;
        kingCol = boardIndex % 8 as BoardIndex;
        if (king === board[kingRow][kingCol])
            break;
    }
    return isLocationInCheck(situation, kingRow, kingCol);
}

export const moveIsSafe = (situation: TSituation, moveFrom: number, moveTo: [BoardIndex, BoardIndex]): boolean => {
    const newSituation = executeMove(situation, moveFrom, moveTo);
    return !isInCheck({ ...newSituation, toMove: newSituation.toMove === 'white' ? 'black' : 'white' });
}

export const getAllMovesForRook = (situation: TSituation, boardIndex: number): MoveBundle => {
    const { toMove, board } = situation;
    const pieceColour = toMove === 'white' ? 'W' : 'B';
    const moves: Array<[BoardIndex, BoardIndex]> = [];
    const checkMoves: Array<[BoardIndex, BoardIndex]> = [];
    const row = Math.floor(boardIndex / 8) as BoardIndex;
    const col = boardIndex % 8 as BoardIndex;
    let posIndex = -1;

    while (row + posIndex >= 0) {
        const piece = board[(row + posIndex) as BoardIndex][col];
        if (piece === '' && moveIsSafe(situation, boardIndex, [row + posIndex as BoardIndex, col])) {
            moves.push([row + posIndex as BoardIndex, col]); // can continue loop
        } else if (piece[0] === pieceColour) {
            break;
        } else if (piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row + posIndex as BoardIndex, col])) {
            moves.push([row + posIndex as BoardIndex, col]);
            break;
        } else if (piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row + posIndex as BoardIndex, col]);
            break;
        }
        posIndex--;
    }

    posIndex = 1;
    while (row + posIndex < 8) {
        const piece = board[(row + posIndex) as BoardIndex][col];
        if (piece === '' && moveIsSafe(situation, boardIndex, [row + posIndex as BoardIndex, col])) {
            moves.push([row + posIndex as BoardIndex, col]);  // can continue loop
        } else if (piece[0] === pieceColour) {
            break;
        } else if (piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row + posIndex as BoardIndex, col])) {
            moves.push([row + posIndex as BoardIndex, col]);
            break;
        } else if (piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row + posIndex as BoardIndex, col]);
            break;
        }
        posIndex++;
    }
    posIndex = -1;

    while (col + posIndex >= 0) {
        const piece = board[row][col + posIndex as BoardIndex];
        if (piece === '' && moveIsSafe(situation, boardIndex, [row, col + posIndex as BoardIndex])) {
            moves.push([row, col + posIndex as BoardIndex]); // can continue loop
        } else if (piece[0] === pieceColour) {
            break;
        } else if (piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row, col + posIndex as BoardIndex])) {
            moves.push([row, col + posIndex as BoardIndex]);
            break;
        } else if (piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row, col + posIndex as BoardIndex]);
            break;
        }
        posIndex--;
    }
    posIndex = 1;

    while (col + posIndex < 8) {
        const piece = board[row][col + posIndex as BoardIndex];
        if (piece === '' && moveIsSafe(situation, boardIndex, [row, col + posIndex as BoardIndex])) {
            moves.push([row, col + posIndex as BoardIndex]); // can continue loop
        } else if (piece[0] === pieceColour) {
            break;
        } else if (piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row, col + posIndex as BoardIndex])) {
            moves.push([row, col + posIndex as BoardIndex]);
            break;
        } else if (piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row, col + posIndex as BoardIndex]);
            break;
        }
        posIndex++;
    }

    return { moves, checkMoves };
}

export const getAllMovesForKnight = (situation: TSituation, boardIndex: number): MoveBundle => {
    const { toMove, board } = situation;
    const pieceColour = toMove === 'white' ? 'W' : 'B';
    const moves: Array<[BoardIndex, BoardIndex]> = [];
    const checkMoves: Array<[BoardIndex, BoardIndex]> = [];
    const row = Math.floor(boardIndex / 8) as BoardIndex;
    const col = boardIndex % 8 as BoardIndex;

    for (const offset of knightOffsets) {
        const newRow = row + offset[0];
        const newCol = col + offset[1];
        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
            const piece = board[newRow as BoardIndex][newCol as BoardIndex];
            if ((piece === '' || (piece[0] !== pieceColour && piece[1] !== 'K')) && moveIsSafe(situation, boardIndex, [newRow as BoardIndex, newCol as BoardIndex])) {
                moves.push([newRow as BoardIndex, newCol as BoardIndex]);
            }
            else if (piece[0] !== pieceColour && piece[1] === 'K') {
                checkMoves.push([newRow as BoardIndex, newCol as BoardIndex]);
            }
        }
    }
    return { moves, checkMoves };
}

export const getAllMovesForBishop = (situation: TSituation, boardIndex: number): MoveBundle => {
    const { toMove, board } = situation;
    const pieceColour = toMove === 'white' ? 'W' : 'B';
    const moves: Array<[BoardIndex, BoardIndex]> = [];
    const checkMoves: Array<[BoardIndex, BoardIndex]> = [];
    const row = Math.floor(boardIndex / 8) as BoardIndex;
    const col = boardIndex % 8 as BoardIndex;
    let rowOffset = -1;
    let colOffset = -1;

    while (row + rowOffset >= 0 && col + colOffset >= 0) {
        const piece = board[row + rowOffset as BoardIndex][col + colOffset as BoardIndex];
        if (piece === '' && moveIsSafe(situation, boardIndex, [row + rowOffset as BoardIndex, col + colOffset as BoardIndex])) {
            moves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
        } else if (piece[0] === pieceColour) {
            break;
        } else if (piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row + rowOffset as BoardIndex, col + colOffset as BoardIndex])) {
            moves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
            break;
        } else if (piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
            break;
        }
        rowOffset--;
        colOffset--;
    }
    rowOffset = 1;
    colOffset = 1;
    while (row + rowOffset < 8 && col + colOffset < 8) {
        const piece = board[row + rowOffset as BoardIndex][col + colOffset as BoardIndex];
        if (piece === '' && moveIsSafe(situation, boardIndex, [row + rowOffset as BoardIndex, col + colOffset as BoardIndex])) {
            moves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
        } else if (piece[0] === pieceColour) {
            break;
        } else if (piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row + rowOffset as BoardIndex, col + colOffset as BoardIndex])) {
            moves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
            break;
        } else if (piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
            break;
        }
        rowOffset++;
        colOffset++;
    }
    rowOffset = -1;
    colOffset = 1;
    while (row + rowOffset >= 0 && col + colOffset < 8) {
        const piece = board[row + rowOffset as BoardIndex][col + colOffset as BoardIndex];
        if (piece === '' && moveIsSafe(situation, boardIndex, [row + rowOffset as BoardIndex, col + colOffset as BoardIndex])) {
            moves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
        } else if (piece[0] === pieceColour) {
            break;
        } else if (piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row + rowOffset as BoardIndex, col + colOffset as BoardIndex])) {
            moves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
            break;
        } else if (piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
            break;
        }
        rowOffset--;
        colOffset++;
    }
    rowOffset = 1;
    colOffset = -1;
    while (((row + rowOffset) < 8) && ((col + colOffset) >= 0)) {
        const piece = board[row + rowOffset as BoardIndex][col + colOffset as BoardIndex];
        if (piece === '' && moveIsSafe(situation, boardIndex, [row + rowOffset as BoardIndex, col + colOffset as BoardIndex])) {
            moves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
        } else if (piece[0] === pieceColour) {
            break;
        } else if (piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row + rowOffset as BoardIndex, col + colOffset as BoardIndex])) {
            moves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
            break;
        } else if (piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row + rowOffset as BoardIndex, col + colOffset as BoardIndex]);
            break;
        }
        rowOffset++;
        colOffset--;
    }

    return { moves, checkMoves };
}

const getPieceAtBoardIndex = (row: BoardIndex, col: BoardIndex, board: BoardType): Piece | '' => {
    // returns the piece at the given board index
    return board[row][col];
}


export const getAllMovesForQueen = (situation: TSituation, boardIndex: number): MoveBundle => {
    const rookMoves = getAllMovesForRook(situation, boardIndex);
    const bishopMoves = getAllMovesForBishop(situation, boardIndex);
    return { moves: rookMoves.moves.concat(bishopMoves.moves) as Array<[BoardIndex, BoardIndex]>, checkMoves: rookMoves.checkMoves.concat(bishopMoves.checkMoves) as Array<[BoardIndex, BoardIndex]> };
}

export const getAllMovesForKing = (situation: TSituation, boardIndex: number): MoveBundle => {
    const { toMove, board } = situation;
    const pieceColour = toMove === 'white' ? 'W' : 'B';
    const moves: Array<[BoardIndex, BoardIndex]> = [];
    const checkMoves: Array<[BoardIndex, BoardIndex]> = [];
    const row = Math.floor(boardIndex / 8) as BoardIndex;
    const col = boardIndex % 8 as BoardIndex;

    for (const offset of kingOffsets) {
        const newRow = row + offset[0];
        const newCol = col + offset[1];
        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
            const piece = board[newRow as BoardIndex][newCol as BoardIndex];

            if ((piece === '' || (piece[0] !== pieceColour && piece[1] !== 'K')) && !isLocationInCheck(situation, newRow as BoardIndex, newCol as BoardIndex)) {
                moves.push([newRow as BoardIndex, newCol as BoardIndex]);
            }
            else if ((piece[0] !== pieceColour) && (piece[1] === 'K')) {
                checkMoves.push([newRow as BoardIndex, newCol as BoardIndex]);
            }
        }
    }
    // check for castling
    if (!isInCheck(situation)) {
        if (pieceColour === 'W')  {
            if (!situation.kingHasMoved.white && !situation.rookHasMoved.white.left && !situation.rookHasMoved.white.right) {
    // check the intermediate squares are empty to the left
                if (board[7][1] === '' && board[7][2] === '' && board[7][3] === '' && !isLocationInCheck(situation, 7, 3 as BoardIndex)) {
                    moves.push([row as BoardIndex, 2 as BoardIndex]); // castle left
                }
                if (board[7][5] === '' && board[7][6] === '' && !isLocationInCheck(situation, 7, 5 as BoardIndex)) {
                    moves.push([row as BoardIndex, 6  as BoardIndex]); // castle right
                }
            }
        } else {
            if (!situation.kingHasMoved.black && !situation.rookHasMoved.black.left && !situation.rookHasMoved.black.right) {
                 // check the intermediate squares are empty to the left
                 if (board[0][1] === '' && board[0][2] === '' && board[0][3] === '' && !isLocationInCheck(situation, 0, 3 as BoardIndex)) {
                    moves.push([row as BoardIndex,2 as BoardIndex]); // castle left
                }
                if (board[0][5] === '' && board[0][6] === '' && !isLocationInCheck(situation, 0, 5 as BoardIndex)) {
                    moves.push([row as BoardIndex, 6 as BoardIndex]); // castle right
                }
            }
        }
    }
    console.log('King Moves:', moves);
    // check if we can castle
    return { moves, checkMoves };
}

export const getAllMovesForPawn = (situation: TSituation, boardIndex: number): MoveBundle => {
    const { toMove, board } = situation;
    const pieceColour = toMove === 'white' ? 'W' : 'B';
    const moves: Array<[BoardIndex, BoardIndex]> = [];
    const checkMoves: Array<[BoardIndex, BoardIndex]> = [];
    const row = Math.floor(boardIndex / 8) as BoardIndex;
    const col = boardIndex % 8 as BoardIndex;
    const direction = pieceColour === 'W' ? -1 : 1;
    const onFirstMove = (pieceColour === 'W' && row === 6) || (pieceColour === 'B' && row === 1);

    // see if we can move 2 squares forward
    if (onFirstMove) {
        if (board[row + direction as BoardIndex][col] === '' && board[row + (2 * direction) as BoardIndex][col] == '') {
            if (moveIsSafe(situation, boardIndex, [row + (2 * direction) as BoardIndex, col])) {
                moves.push([row + (2 * direction) as BoardIndex, col]);
            }
        }
    
// see if we can do an en-passant capture
        let pieceLeft = null;
        let pieceRight = null;
        const enemyPawn = pieceColour === 'W' ? 'BP' : 'WP';
        if (col > 0) {
            pieceLeft = board[row][col - 1 as BoardIndex];
            if (pieceLeft === enemyPawn && situation.moveHistory.length > 0) {
                const lastMove = situation.moveHistory[situation.moveHistory.length - 1];
                if (lastMove && lastMove.length === 4) {
                    const [fromRow, fromCol, toRow, toCol] = lastMove;
                    if (Math.abs((fromRow ?? 0) - (toRow ?? 0)) === 2) {
                        moves.push([row + direction as BoardIndex, col - 1 as BoardIndex]);
                        // need to flag this as an en-passant move
                    }
                }
            }
        }  if (col < 7) {
             pieceRight = board[row][col + 1 as BoardIndex];
             if (pieceRight === enemyPawn && situation.moveHistory.length > 0 ) {    
                const lastMove = situation.moveHistory[situation.moveHistory.length - 1];
                if (lastMove && lastMove.length === 4) {
                    const [fromRow, fromCol, toRow, toCol] = lastMove;
                    if (Math.abs((fromRow ?? 0) - (toRow ?? 0)) === 2) {
                        moves.push([row + direction as BoardIndex, col + 1 as BoardIndex]);
                        // need to flag this as an en-passant move
                    }
                   
                }
             }
        }
    }
    // see if we can move 1 square forward
    if (row + direction >= 0 && row + direction < 8) {
        const piece = board[row + direction as BoardIndex][col];
        if (piece === '') {
            if (moveIsSafe(situation, boardIndex, [row + direction as BoardIndex, col])) {
                moves.push([row + direction as BoardIndex, col]);
            }
        }
    }
    // see if we can capture a piece diagonally
    if (row + direction >= 0 && row + direction < 8 && col + 1 >= 0 && col + 1 < 8) {
        const piece = board[row + direction as BoardIndex][col + 1 as BoardIndex];
        if (piece !== '' && piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row + direction as BoardIndex, col + 1 as BoardIndex])) {
            moves.push([row + direction as BoardIndex, col + 1 as BoardIndex]);
        } else if (piece !== '' && piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row + direction as BoardIndex, col + 1 as BoardIndex]);
        }
    }
    if (row + direction >= 0 && row + direction < 8 && col - 1 >= 0 && col - 1 < 8) {
        const piece = board[row + direction as BoardIndex][col - 1 as BoardIndex];
        if (piece !== '' && piece[0] !== pieceColour && piece[1] !== 'K' && moveIsSafe(situation, boardIndex, [row + direction as BoardIndex, col - 1 as BoardIndex])) {
            moves.push([row + direction as BoardIndex, col - 1 as BoardIndex]);
        } else if (piece !== '' && piece[0] !== pieceColour && piece[1] === 'K') {
            checkMoves.push([row + direction as BoardIndex, col - 1 as BoardIndex]);
        }
    }
    return { moves, checkMoves };
}


export const getAllMoves = (situation: TSituation): { moves: Array<Array<[BoardIndex, BoardIndex]>>, situations: TSituation[][] } => {
    const colShort: PieceColour = situation.toMove === 'white' ? 'W' : 'B';

    const inCheck = isInCheck(situation);

    // find out if we are in check

    const moves: Array<Array<[BoardIndex, BoardIndex]>> = Array.from({ length: 64 }).map((_, boardIndex): Array<[BoardIndex, BoardIndex]> => {
        const row = Math.floor(boardIndex / 8) as BoardIndex;
        const col = boardIndex % 8 as BoardIndex;
        const piece = situation.board[row][col];

        if ((undefined !== piece) && (piece as string).length === 2 && piece !== '' && (piece as string)[0] === colShort) {
            switch (piece[1]) {
                case 'R':
                    const { moves: rookMoves, checkMoves: rookCheckMoves } = getAllMovesForRook(situation, boardIndex);
                    return rookMoves;
                    break;
                case 'N':
                    const { moves: knightMoves, checkMoves: knightCheckMoves } = getAllMovesForKnight(situation, boardIndex);
                    return knightMoves;
                    break;
                case 'B':
                    const { moves: bishopMoves, checkMoves: bishopCheckMoves } = getAllMovesForBishop(situation, boardIndex);
                    return bishopMoves;
                    break;
                case 'Q':
                    const { moves: queenMoves, checkMoves: queenCheckMoves } = getAllMovesForQueen(situation, boardIndex);
                    return queenMoves;
                    break;
                case 'K':
                    const { moves: kingMoves, checkMoves: kingCheckMoves } = getAllMovesForKing(situation, boardIndex);
                    return kingMoves;
                    break;
                case 'P':
                    const { moves: pawnMoves, checkMoves: pawnCheckMoves } = getAllMovesForPawn(situation, boardIndex);
                    return pawnMoves;
                    break;
                default:
                    return [] as Array<[BoardIndex, BoardIndex]>;
            }

        }
        return [] as Array<[BoardIndex, BoardIndex]>;
    })

    const situations: TSituation[][] = moves.map((moveList, boardIndex) => {
        const newSituations: TSituation[] = moveList.map((move, moveIndex) => {
            const row = Math.floor(boardIndex / 8) as BoardIndex;
            const col = boardIndex % 8 as BoardIndex;
            const piece = situation.board[row][col];
            const newSituation = executeMove(situation, boardIndex, move) as TSituation;
          //  const newBoard: BoardType = situation.board.map(l => [...l]) as BoardType;
          //  newBoard[row][col] = '';
          //  newBoard[move[0]][move[1]] = piece;
           // return newBoard;
           return newSituation;
        });
        return newSituations;
    });

    return { moves, situations };

}

const pieceScores = {
    'P': 1,
    'N': 3,
    'B': 3,
    'R': 5,
    'Q': 9,
    'K': 0,
}

export const scoreBoard = (situation: TSituation, pieceColour: PieceColour): number => {
    let score = 0;
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = situation.board[row as BoardIndex][col as BoardIndex] as Piece;
            if (piece) {
                if (piece[0] === pieceColour) {
                    score += pieceScores[piece[1] as keyof typeof pieceScores];


                } else {
                    score -= pieceScores[piece[1] as keyof typeof pieceScores];
                }
            }
        }
    }
   
    return score;
}

export const scoreBoardOneLevelDeeper = (newSituation: TSituation, pieceColour: PieceColour): number => {
    const score = scoreBoard(newSituation, pieceColour);

    const opponentColour: PieceColour = pieceColour === 'W' ? 'B' : 'W';
    const sitMoves = getAllMoves(newSituation);
    const moves = sitMoves.moves.flat();
    const situations = sitMoves.situations.flat();
    
    const opponentScores = moves.map((move,idx) =>  {
        const situation = situations[idx];
        if (situation) {
            const opponentScore = scoreBoard(situation, opponentColour);
            return opponentScore;
        }
        return 0;
    });
    const maxOpponentScore = Math.max(...opponentScores);
    return score - maxOpponentScore;
}

export const createSituationAtStep = (situation: TSituation, step: number): TSituation => {
    let initialSituation = {...startGame};
    for (let i = 0; i < step; i++) {
        const move = situation.moveHistory[i];
        if (move) {
            initialSituation = executeMove(initialSituation,move[0] * 8 + move[1], [move[2],move[3]]);
        }
    }
    return initialSituation;
}