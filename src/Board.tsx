import React, {useEffect, useRef, useState } from 'react';
import { useDrag, useDrop } from 'react-dnd'

import {
    getAllMoves, PIECE_SYMBOLS,
    getAllMovesForBishop, getAllMovesForRook, getAllMovesForKing, getAllMovesForKnight, getAllMovesForPawn,
    getAllMovesForQueen, moveIsSafe, executeMove,
    isInCheck, scoreBoard,scoreBoardOneLevelDeeper,createSituationAtStep
} from './boardUtils';
import { whiteToCastle } from './setups/whiteToCastle';
import { startGame } from './setups/startGame';
import { whiteCanEnPassent } from './setups/whiteCanEnPassent';
import { blackInCheck } from './setups/blackInCheck';

type BR = 'BR';
type BN = 'BN';
type BB = 'BB';
type BQ = 'BQ';
type BK = 'BK';
type BP = 'BP';

type WR = 'WR';
type WN = 'WN';
type WB = 'WB';
type WQ = 'WQ';
type WK = 'WK';
type WP = 'WP';

export type Piece = BR | BN | BB | BQ | BK | BP | WR | WN | WB | WQ | WK | WP;
type XP = '';

export const BR: Piece = 'BR';
export const BN: Piece = 'BN';
export const BB: Piece = 'BB';
export const BQ: Piece = 'BQ';
export const BK: Piece = 'BK';
export const BP: Piece = 'BP';
export const WR: Piece = 'WR';
export const WN: Piece = 'WN';
export const WB: Piece = 'WB';
export const WQ: Piece = 'WQ';
export const WK: Piece = 'WK';
export const WP: Piece = 'WP';
export const XP: XP = '';

export type Colour = 'white' | 'black';
export type PieceColour = 'W' | 'B';

//type BoardType = Array<Array<Piece | XP>>;
type BoardLine = [Piece | XP, Piece | XP, Piece | XP, Piece | XP, Piece | XP, Piece | XP, Piece | XP, Piece | XP];
export type BoardType = [BoardLine, BoardLine, BoardLine, BoardLine, BoardLine, BoardLine, BoardLine, BoardLine];
export type BoardIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type MoveBundle = { moves: Array<[BoardIndex, BoardIndex]>, checkMoves: Array<[BoardIndex, BoardIndex]> };

export type TSituation = {
    board: BoardType,
    toMove: Colour,
    moveHistory: Array<[BoardIndex,BoardIndex,BoardIndex,BoardIndex]>,
    hasCastled: { white: boolean, black: boolean },
    kingHasMoved: { white: boolean, black: boolean },
    rookHasMoved: { white: { left: boolean, right: boolean }, black: { left: boolean, right: boolean } },
}

const Piece: React.FC<{ piece: string }> = ({ piece }) => {
    return <span>{PIECE_SYMBOLS[piece as keyof typeof PIECE_SYMBOLS] ?? ''}</span>
}

const ActivePiece: React.FC<{ piece: string, rowIndex: number, colIndex: number }> = ({ piece, rowIndex, colIndex }) => {
    const drag = useRef<HTMLDivElement>(null);
    const [collected, dragConnector, dragPreview] = useDrag(() => ({
        type: piece.substring(1, 2),
        beginDrag: () => {
            return { piece, rowIndex, colIndex };
        },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
        item: { piece, rowIndex, colIndex }
    }))
    dragConnector(drag);
    return <span ref={drag} role='handle' className='outline-2 hover:cursor-grab'>{PIECE_SYMBOLS[piece as keyof typeof PIECE_SYMBOLS] ?? ''}</span>
}

interface IChessSquareProps {
    rowIndex: number;
    colIndex: number;
    situation: TSituation;
    setSituation: React.Dispatch<React.SetStateAction<TSituation>>;
    piece: keyof typeof PIECE_SYMBOLS | XP;
    isActive: boolean;
}

const ChessSquare: React.FC<IChessSquareProps> = ({ rowIndex, colIndex, situation, setSituation, piece, isActive }) => {
    const { toMove } = situation;
    const dropRef = useRef<HTMLTableCellElement>(null);
 
    const [{ canDrop, isOver }, dropConnector] = useDrop(() => ({
        accept: ['P', 'R', 'N', 'B', 'Q', 'K'],
        drop: (item, monitor) => {
            console.log(`Dropped piece on square ${rowIndex}, ${colIndex}`);
                 const { piece, rowIndex: rowIndexFrom, colIndex: colIndexFrom } = item as { piece: string, rowIndex: number, colIndex: number };
            const fromIndex = (rowIndexFrom * 8 + colIndexFrom) as BoardIndex;
            const newSituation = executeMove(situation, fromIndex, [rowIndex as BoardIndex, colIndex as BoardIndex]);
            setSituation(newSituation);
        },

        canDrop: (item, monitor) => {
            const { piece, rowIndex: rowIndexFrom, colIndex: colIndexFrom } = monitor.getItem() as { piece: string, rowIndex: number, colIndex: number };
            if (piece.length === 2) {
                let moves: MoveBundle = { moves: [], checkMoves: [] };
                if (piece[1] === 'P') {
                    moves = getAllMovesForPawn(situation, (rowIndexFrom * 8 + colIndexFrom) as BoardIndex);
                } else if (piece[1] === 'R') {
                    moves = getAllMovesForRook(situation, (rowIndexFrom * 8 + colIndexFrom) as BoardIndex);
                } else if (piece[1] === 'N') {
                    moves = getAllMovesForKnight(situation, (rowIndexFrom * 8 + colIndexFrom) as BoardIndex);
                } else if (piece[1] === 'B') {
                    moves = getAllMovesForBishop(situation, (rowIndexFrom * 8 + colIndexFrom) as BoardIndex);
                } else if (piece[1] === 'K') {
                    moves = getAllMovesForKing(situation, (rowIndexFrom * 8 + colIndexFrom) as BoardIndex);
                } else if (piece[1] === 'Q') {
                     moves = getAllMovesForQueen(situation, (rowIndexFrom * 8 + colIndexFrom) as BoardIndex);
                }
                if (moves.moves.some(([r, c]) => r === rowIndex && c === colIndex)) {
                    return true;
                }
            }
            return false;
        },
        collect: (monitor) => ({
            isOver: !!monitor.isOver(),
            canDrop: !!monitor.canDrop(),
        })
    }), [situation, rowIndex, colIndex]);
    dropConnector(dropRef);

    const isWhite = ((rowIndex & 1) ^ (colIndex & 1)) === 0;
    let active = false;
    if (isActive) {
       active = piece.length > 0 && ((toMove === 'white' as const && 'W' === piece.charAt(0)) || (toMove === 'black' as const && 'B' === piece.charAt(0)));
    }
    return (<td ref={dropRef} className={`cell ${canDrop ? 'outline-2' : ''}`} key={`cell-${rowIndex}-${colIndex}`} >
        <span className={`w-10 h-10 text-center flex items-center justify-center text-3xl ${isWhite ? 'bg-amber-400' : 'bg-amber-800'} ${piece.length > 0 && piece[0] === 'W' ? 'text-white' : 'text-black'}`}>
            {piece.length > 0 ? (active ? <ActivePiece piece={piece} rowIndex={rowIndex} colIndex={colIndex} /> : <Piece piece={piece} />) : ''}
        </span></td>);
}


export const ChessBoard: React.FC<{ situation: TSituation, setSituation:React.Dispatch<React.SetStateAction<TSituation>>, isActive: boolean }> = ({ situation , setSituation, isActive}) => {
    return (<table>
        <tbody>
            {
                situation.board.map((row, rowIndex) => (
                    <tr className='row' key={`row-${rowIndex}`}>{
                        row.map((piece, colIndex) => <ChessSquare key={`cell-${rowIndex}-${colIndex}`} rowIndex={rowIndex} colIndex={colIndex} situation={situation} setSituation={setSituation} piece={piece} isActive={isActive} />)
                    }
                    </tr>
                ))
            }
        </tbody>
    </table>);
}



export const Board: React.FC<{}> = ({ }) => { 
    const [whiteIsComputer, setWhiteIsComputer] = useState(false);
    const [blackIsComputer, setBlackIsComputer] = useState(true);
    const [active, setActive] = useState(false);
    const [gameOver, setGameOver] = useState(false);

    const [board, setBoard] = useState<BoardType>([
        [BR, BN, BB, BQ, BK, BB, BN, BR],
        [BP, BP, BP, BP, BP, BP, BP, BP],
        [XP, XP, XP, XP, XP, XP, XP, XP],
        [XP, XP, XP, XP, XP, XP, XP, XP],
        [XP, XP, XP, XP, XP, XP, XP, XP],
        [XP, XP, XP, XP, XP, XP, XP, XP],
        [WP, WP, WP, WP, WP, WP, WP, WP],
        [WR, WN, WB, WQ, WK, WB, WN, WR],
    ]);

    const [situation, setSituation] = useState<TSituation>({
        board: [
            [BR, BN, BB, BQ, BK, BB, BN, BR],
            [BP, BP, BP, BP, BP, BP, BP, BP],
            [XP, XP, XP, XP, XP, XP, XP, XP],
            [XP, XP, XP, XP, XP, XP, XP, XP],
            [XP, XP, XP, XP, XP, XP, XP, XP],
            [XP, XP, XP, XP, XP, XP, XP, XP],
            [WP, WP, WP, WP, WP, WP, WP, WP],
            [WR, WN, WB, WQ, WK, WB, WN, WR],
        ] as BoardType,
        moveHistory: [],
        toMove: 'white',
        hasCastled: { white: false, black: false },
        kingHasMoved: { white: false, black: false },
        rookHasMoved: { white: { left: false, right: false }, black: { left: false, right: false } },
    });

    useEffect(() => {
        setSituation(startGame);
        setGameOver(false);
    }, []);


    useEffect(() => {
        if ((situation.toMove === 'black' && blackIsComputer) || (situation.toMove === 'white' && whiteIsComputer))  {
            setActive(false);
            const { moves, situations } = getAllMoves(situation);

            console.log('Moves:', moves.flat());
            console.log('Situations:', situations);
            const flatSituations = situations.flat();
            console.log('Flat situations:', flatSituations.map(s => s.board));
            const toMove: PieceColour = situation.toMove === 'white' ? 'W' : 'B';
            if (flatSituations.length > 0) {
                const scores = flatSituations.map(newSituation => scoreBoardOneLevelDeeper(newSituation, toMove));

                console.log('Scores:', scores);
                const maxScore = Math.max(...scores);
                const maxScoreIndex = scores.indexOf(maxScore);
                const bestMove: TSituation | undefined = flatSituations[maxScoreIndex];
              //  const newSituation = executeMove(situation, bestMove, [situation.toMove === 'white' ? 'W' : 'B', situation]);

              setSituation(bestMove as TSituation);
            }
        } else {
            setActive(true);
        }
    }, [ situation, blackIsComputer, whiteIsComputer]);
    /*
    
        if ((undefined !== piece) && (piece as string).length === 2 && piece !== XP && (piece as string)[0] === pieceColour && (piece as string)[1] === 'K') {
    
            for (let boardIndex = 0; boardIndex < 64; boardIndex++ ) {
                const row = Math.floor(boardIndex / 8) as BoardIndex;
                const col = boardIndex % 8 as BoardIndex;
                const piece = situation.board[row][col];
                if ((undefined !== piece) && (piece as string).length === 2 && piece !== XP && (piece as string)[0] === colShort) {
                    switch(piece[1]) {
                        case 'R':
                            const {checkMoves:rookCheckMoves} = getAllMovesForRook(situation, colShort, boardIndex);
                            if (rookCheckMoves.length > 0) {
                                return true;
                            }
                            break;
                        case 'N':
                            const {checkMoves:knightCheckMoves} = getAllMovesForKnight(situation, colShort, boardIndex);
                            if (knightCheckMoves.length > 0) {
                                return true;
                            }
                            break;
                            case 'B':
                                const {checkMoves:bishopCheckMoves} = getAllMovesForBishop(situation, colShort, boardIndex);
                                if (bishopCheckMoves.length > 0) {
                                    return true;
                                }
                                break;
                            case 'Q':
                                const {checkMoves:queenCheckMoves} = getAllMovesForQueen(situation, colShort, boardIndex);
                                if (queenCheckMoves.length > 0) {
                                    return true;
                                }
                                break;
                            case 'K':
                                const {checkMoves:kingCheckMoves} = getAllMovesForKing(situation, colShort, boardIndex);
                                if (kingCheckMoves.length > 0) {
                                    return true;
                                }
                                break;
                            case 'P':
                                const {checkMoves:pawnCheckMoves} = getAllMovesForPawn(situation, colShort, boardIndex);
                                if (pawnCheckMoves.length > 0) {
                                    return true;
                                }
                                break;
                        }
                }
            }
            return false;
        }
    */
  //  const initialBoard = situation.board.map(l => [...l]) as BoardType;

    //const { moves, boards } = getAllMoves(situation);

    //const flatBoards = boards.flat();
    // make a random move
   // const randomMove: BoardType = flatBoards[Math.floor(Math.random() * flatBoards.length)] as BoardType;
   // const newSituation = { ...situation, board: randomMove?.map(l => [...l]) as BoardType, toMove: 'black' as Colour };
    /*const {moves:blackMoves, boards:blackBoards} = getAllMoves(newSituation);
    const flatBlackBoards = blackBoards.flat();
    const randomMove2:BoardType = flatBlackBoards[Math.floor(Math.random() * flatBlackBoards.length)] as BoardType;
 
    const newSituation2 = {...newSituation, board: randomMove2?.map(l => [...l]) as BoardType, toMove: 'white' as Colour};
    const {moves:whiterMoves, boards:whiteBoards} = getAllMoves(newSituation2);
    const flatWhiteBoards = whiteBoards.flat();
    const randomMove3:BoardType = flatWhiteBoards[Math.floor(Math.random() * flatWhiteBoards.length)] as BoardType;
 */
    return (<div >
        <h1 className='text-2xl font-bold' > Board 3 </h1>
        <div className='m-2'>
            <ChessBoard situation={situation} setSituation={setSituation} isActive={active}/>
            {gameOver && <div className='text-2xl font-bold'>Game Over</div>}
            <div className='flex flex-row gap-2'><span className='text-xs font-bold'>{situation.toMove} to move</span>
            {situation.moveHistory.length > 0 && <button onClick={() => setSituation(createSituationAtStep(situation, situation.moveHistory.length - 2))} className='text-xs font-bold'>Back</button>}
            <span className='text-xs font-bold'>{situation.rookHasMoved.white.left ? 'White left rook has moved' : ''}</span>
            <span className='text-xs font-bold'>{situation.rookHasMoved.white.right ? 'White right rook has moved' : ''}</span>
            <span className='text-xs font-bold'>{situation.rookHasMoved.black.left ? 'Black left rook has moved' : ''}</span>
            <span className='text-xs font-bold'>{situation.rookHasMoved.black.right ? 'Black right rook has moved' : ''}</span>
            </div>
        </div>
        <div className='m-2 w-full'>
            <pre className='text-sm w-full'>
            <code>{JSON.stringify(situation, null, 2)}</code>
            </pre>
        </div>
    </div>)
}

