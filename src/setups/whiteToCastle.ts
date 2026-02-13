import type { TSituation } from "../Board";

export const whiteToCastle:TSituation = {
    board: [
      [
        "BR",
        "BN",
        "BB",
        "",
        "BK",
        "BB",
        "BN",
        "BR"
      ],
      [
        "BP",
        "",
        "BP",
        "BQ",
        "BP",
        "",
        "BP",
        "BP"
      ],
      [
        "",
        "BP",
        "",
        "",
        "",
        "BP",
        "",
        ""
      ],
      [
        "",
        "WB",
        "",
        "BP",
        "",
        "",
        "",
        ""
      ],
      [
        "",
        "",
        "",
        "WP",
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
        "WP",
        "WN",
        "",
        ""
      ],
      [
        "WP",
        "WP",
        "WP",
        "",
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
        "",
        "",
        "WR"
      ]
    ],
    moveHistory: [
      [
        6,
        3,
        4,
        3
      ],
      [
        1,
        3,
        3,
        3
      ],
      [
        7,
        6,
        5,
        5
      ],
      [
        1,
        5,
        2,
        5
      ],
      [
        6,
        4,
        5,
        4
      ],
      [
        1,
        1,
        2,
        1
      ],
      [
        7,
        5,
        3,
        1
      ],
      [
        0,
        3,
        1,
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
  }