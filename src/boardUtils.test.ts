
import {describe, expect, test } from 'vitest'
import type { Situation, BoardType } from "./Board";
import {isLocationInCheck, getAllMovesForKing } from "./boardUtils";

function createBoard(board: BoardType): BoardType {
  return board;
}

function createSituation(board: BoardType, toMove: 'white' | 'black'): Situation {
  return {
    board,
    hasCastled: { white: false, black: false },
    rookHasMoved: { white: { left: false, right: false }, black: { left: false, right: false } },
    kingHasMoved: { white: false, black: false },
    toMove,
  };
}
describe('isLocationInCheck', () => {
  test('returns true if the king is in check', () => {
    const board: BoardType = Array(8).fill(null).map(() => Array(8).fill('')) as BoardType;
    board[3][3] = 'WK'; // White king at center
    board[3][4] = 'BR'; // Black rook next to king
    let situation = createSituation(board, 'white');
    expect(isLocationInCheck(situation, 3, 3)).toBe(true);
    board[3][4] = '';
    situation = createSituation(board, 'white');
    expect(isLocationInCheck(situation, 3, 3)).toBe(false);
    board[3][4] = 'BB';
    situation = createSituation(board, 'white');
    expect(isLocationInCheck(situation, 3, 3)).toBe(false);
    board[3][4] = '';
    board[4][4] = 'BN';
    situation = createSituation(board, 'white');
    expect(isLocationInCheck(situation, 3, 3)).toBe(true);
  });
});

describe('getAllMovesForKing', () => {
  test('returns all 8 moves for king in center with no obstructions', () => {
    const board: BoardType = Array(8).fill(null).map(() => Array(8).fill('')) as BoardType;
    board[3][3] = 'WK'; // White king at center
    const situation = createSituation(board, 'white');
    const { moves } = getAllMovesForKing(situation, 3 * 8 + 3);
    expect(moves.length).toBe(8);
  });

  test('includes safe captures of enemy pieces in moves', () => {
    const board: BoardType = Array(8).fill(null).map(() => Array(8).fill('')) as BoardType;
    board[0][0] = 'WK'; // White king
    board[0][1] = 'BP'; // Black pawn (safe capture)
    const situation = createSituation(board, 'white');
    
    const { moves } = getAllMovesForKing(situation, 0);
    expect(moves.some(m => m[0] === 0 && m[1] === 1)).toBe(true);
  });

  test('adds enemy king captures to checkMoves (not moves)', () => {
    const board: BoardType = Array(8).fill(null).map(() => Array(8).fill('')) as BoardType;
    board[0][0] = 'WK'; // White king
    board[1][1] = 'BK'; // Black king
    const situation = createSituation(board, 'white');
    
    const { moves, checkMoves } = getAllMovesForKing(situation, 0);
    expect(moves.length).toBe(2); // (0,1) and (1,0) are safe
    expect(checkMoves.length).toBe(1);
    expect(checkMoves?.[0]?.[0]).toBe(1);
    expect(checkMoves?.[0]?.[1]).toBe(1);
  });
});