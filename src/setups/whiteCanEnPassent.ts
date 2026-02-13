import type {TSituation} from '../Board';
import { BR, BN, BB, BQ, BK, BP, WR, WN, WB, WQ, WK, WP, XP } from '../Board';
export const whiteCanEnPassent:TSituation = {
    "board": [
      [
        "BR",
        "BN",
        "BB",
        "BQ",
        "BK",
        "BB",
        "BN",
        "BR"
      ],
      [
        "",
        "BP",
        "BP",
        "",
        "BP",
        "BP",
        "BP",
        "BP"
      ],
      [
        "BP",
        "",
        "",
        "",
        "",
        "",
        "",
        ""
      ],
      [
        "",
        "",
        "",
        "BP",
        "WP",
        "",
        "",
        ""
      ],
      [
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        ""
      ],
      [
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        ""
      ],
      [
        "WP",
        "WP",
        "WP",
        "WP",
        "",
        "WP",
        "WP",
        "WP"
      ],
      [
        "WR",
        "WN",
        "WB",
        "WQ",
        "WK",
        "WB",
        "WN",
        "WR"
      ]
    ],
    "moveHistory": [
      [
        6,
        4,
        4,
        4
      ],
      [
        1,
        0,
        2,
        0
      ],
      [
        4,
        4,
        3,
        4
      ],
      [
        1,
        3,
        3,
        3
      ]
    ],
    "toMove": "white",
    "hasCastled": {
      "white": false,
      "black": false
    },
    "kingHasMoved": {
      "white": false,
      "black": false
    },
    "rookHasMoved": {
      "white": {
        "left": false,
        "right": false
      },
      "black": {
        "left": false,
        "right": false
      }
    }
  };