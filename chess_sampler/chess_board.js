// chess_board.js
// Chess Sampler — jsui board rendering and interaction
// Used by chess_sampler.maxpat (Max for Live)
//
// Outlets:
//   0 → movement list [piece_type, from_col, from_row, to_col, to_row]
//   1 → status string (route to a [prepend set] then a [comment] for display)

autowatch = 1;
outlets = 2;

// ─── Board geometry ──────────────────────────────────────────
var COLS = 8, ROWS = 8, CELL = 40;
var W = COLS * CELL;   // 320 px
var H = ROWS * CELL;   // 320 px

// ─── Piece data ───────────────────────────────────────────────
// Index 0 unused (0 = empty cell)
var NAMES  = ["", "Pawn",  "Knight", "Bishop", "Rook",  "Queen", "King"];
var SYMS   = ["", "P",     "N",      "B",      "R",     "Q",     "K"];

// RGBA colours for each piece token
var COLORS = [
    null,
    [0.97, 0.97, 0.87, 1.0],  // 1 Pawn   — cream
    [0.78, 0.88, 0.98, 1.0],  // 2 Knight — sky blue
    [0.94, 0.80, 0.98, 1.0],  // 3 Bishop — lavender
    [0.99, 0.94, 0.72, 1.0],  // 4 Rook   — gold
    [0.80, 0.98, 0.80, 1.0],  // 5 Queen  — mint
    [0.98, 0.78, 0.78, 1.0]   // 6 King   — rose
];

// ─── Board state ──────────────────────────────────────────────
var board         = new Array(64).fill(0);
var selectedCell  = -1;   // cell index of piece being moved (-1 = none)
var selectedPiece = 0;    // piece type of the selected piece
var hoverCell     = -1;   // cell under the mouse cursor
var currentType   = 1;    // piece type placed when clicking an empty cell

// ─── Helpers ─────────────────────────────────────────────────
function idx(c, r) { return r * COLS + c; }
function get(c, r) { return board[idx(c, r)]; }
function set(c, r, v) { board[idx(c, r)] = v; }

function cellAt(x, y) {
    var c = Math.floor(x / CELL);
    var r = Math.floor(y / CELL);
    return (c >= 0 && c < COLS && r >= 0 && r < ROWS) ? idx(c, r) : -1;
}

function squareName(c, r) {
    return String.fromCharCode(97 + c) + (ROWS - r);
}

function status(msg) { outlet(1, msg); }

// ─── Mouse interaction ───────────────────────────────────────
function onclick(x, y, but) {
    if (but !== 1) return;

    var cell  = cellAt(x, y);
    if (cell < 0) return;

    var col   = cell % COLS;
    var row   = Math.floor(cell / COLS);
    var piece = board[cell];

    if (selectedCell < 0) {
        // ── Phase 1: select an existing piece, or place a new one ──
        if (piece > 0) {
            selectedCell  = cell;
            selectedPiece = piece;
            status("Selected " + NAMES[piece] + " on " + squareName(col, row) +
                   "  —  click destination to move");
        } else {
            board[cell] = currentType;
            status("Placed " + NAMES[currentType] + " on " + squareName(col, row));
        }
    } else {
        if (cell === selectedCell) {
            // ── Deselect ──
            selectedCell  = -1;
            selectedPiece = 0;
            status("Deselected");
        } else {
            // ── Phase 2: execute the move ──
            var fromCol = selectedCell % COLS;
            var fromRow = Math.floor(selectedCell / COLS);
            var mp      = selectedPiece;

            board[selectedCell] = 0;
            board[cell]         = mp;
            selectedCell        = -1;
            selectedPiece       = 0;

            // Fire playback event
            outlet(0, mp, fromCol, fromRow, col, row);
            status(NAMES[mp] + ":  " + squareName(fromCol, fromRow) +
                   "  →  " + squareName(col, row));
        }
    }

    mgraphics.redraw();
}

function onmousemove(x, y) {
    var cell = cellAt(x, y);
    if (cell !== hoverCell) {
        hoverCell = cell;
        mgraphics.redraw();
    }
}

// ─── Rendering ───────────────────────────────────────────────
function paint() {
    var g = mgraphics;

    // Background
    g.set_source_rgba(0.07, 0.07, 0.09, 1.0);
    g.rectangle(0, 0, W + 2, H + 2);
    g.fill();

    // Squares and pieces
    for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
            var cell  = idx(c, r);
            var light = (r + c) % 2 === 0;
            var sel   = (cell === selectedCell);
            var hover = (cell === hoverCell && board[cell] > 0);
            var x0    = c * CELL, y0 = r * CELL;

            if (sel)        g.set_source_rgba(0.18, 0.82, 0.44, 1.0);
            else if (hover) g.set_source_rgba(0.72, 0.78, 0.55, 1.0);
            else if (light) g.set_source_rgba(0.88, 0.78, 0.63, 1.0);
            else            g.set_source_rgba(0.47, 0.36, 0.23, 1.0);

            g.rectangle(x0, y0, CELL, CELL);
            g.fill();

            if (board[cell] > 0) drawPiece(g, c, r, board[cell]);
        }
    }

    // Grid lines
    g.set_source_rgba(0.0, 0.0, 0.0, 0.17);
    g.set_line_width(0.5);
    for (var i = 1; i < COLS; i++) {
        g.move_to(i * CELL, 0); g.line_to(i * CELL, H); g.stroke();
    }
    for (var j = 1; j < ROWS; j++) {
        g.move_to(0, j * CELL); g.line_to(W, j * CELL); g.stroke();
    }

    // Board border
    g.set_source_rgba(0.26, 0.26, 0.30, 1.0);
    g.set_line_width(2.0);
    g.rectangle(0, 0, W, H);
    g.stroke();

    // File labels  a–h
    g.set_source_rgba(0.60, 0.60, 0.60, 0.70);
    g.set_font_size(8);
    for (var c = 0; c < COLS; c++) {
        g.move_to(c * CELL + CELL - 10, H - 3);
        g.text_path(String.fromCharCode(97 + c));
        g.fill();
    }
    // Rank labels  1–8
    for (var r = 0; r < ROWS; r++) {
        g.move_to(2, r * CELL + 11);
        g.text_path((ROWS - r).toString());
        g.fill();
    }
}

function drawPiece(g, col, row, type) {
    var cx = col * CELL + CELL * 0.5;
    var cy = row * CELL + CELL * 0.5;
    var rr = CELL * 0.37;
    var c  = COLORS[type];

    // Drop shadow
    g.set_source_rgba(0, 0, 0, 0.28);
    g.ellipse(cx - rr + 2, cy - rr + 2, rr * 2, rr * 2);
    g.fill();

    // Body
    g.set_source_rgba(c[0], c[1], c[2], c[3]);
    g.ellipse(cx - rr, cy - rr, rr * 2, rr * 2);
    g.fill();

    // Highlight rim
    g.set_source_rgba(1.0, 1.0, 1.0, 0.32);
    g.set_line_width(2.0);
    g.ellipse(cx - rr, cy - rr, rr * 2, rr * 2);
    g.stroke();

    // Outline
    g.set_source_rgba(0.10, 0.10, 0.10, 0.85);
    g.set_line_width(1.5);
    g.ellipse(cx - rr, cy - rr, rr * 2, rr * 2);
    g.stroke();

    // Letter symbol
    g.set_source_rgba(0.08, 0.08, 0.08, 0.95);
    g.set_font_size(12);
    g.move_to(cx - 4.5, cy + 5);
    g.text_path(SYMS[type]);
    g.fill();
}

// ─── External messages (called from patch) ───────────────────

// umenu sends 0-indexed int → convert to 1-indexed type
function setPieceType(n) {
    currentType = (n | 0) + 1;
    status("Placement mode: " + NAMES[currentType] +
           "  (click empty square to place)");
    mgraphics.redraw();
}

// Clear all pieces
function clearBoard() {
    for (var i = 0; i < 64; i++) board[i] = 0;
    selectedCell  = -1;
    selectedPiece = 0;
    mgraphics.redraw();
    status("Board cleared");
}

// Load standard chess starting position
function setupPosition() {
    clearBoard();
    // Rook, Knight, Bishop, Queen, King, Bishop, Knight, Rook
    var back = [4, 2, 3, 5, 6, 3, 2, 4];
    for (var c = 0; c < COLS; c++) {
        set(c, 7, back[c]);  set(c, 6, 1);   // black pieces + pawns
        set(c, 1, 1);        set(c, 0, back[c]); // white pawns + pieces
    }
    mgraphics.redraw();
    status("Standard position loaded  —  32 pieces ready");
}

// ─── Initialise mgraphics ────────────────────────────────────
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;
