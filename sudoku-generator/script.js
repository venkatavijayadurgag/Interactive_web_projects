const sudokuBoard = document.getElementById('sudokuBoard');
const difficultySelect = document.getElementById('difficulty');
const newGameBtn = document.getElementById('newGameBtn');
const resetBtn = document.getElementById('resetBtn');
const checkBtn = document.getElementById('checkBtn');
const hintBtn = document.getElementById('hintBtn');
const feedback = document.getElementById('feedback');
const notesToggle = document.getElementById('notesToggle');
const pauseToggle = document.getElementById('pauseToggle');
const darkToggle = document.getElementById('darkToggle');
const candidatesToggle = document.getElementById('candidatesToggle');

const difficultyClues = {
  easy: 45,
  medium: 36,
  hard: 28
};

let solutionGrid = [];
let puzzleGrid = [];
let originalGrid = [];
let notesMode = false;
let paused = false;
let showCandidates = false;

const createGrid = () => Array.from({ length: 9 }, () => Array(9).fill(0));

const cloneGrid = (grid) => grid.map(row => [...row]);

const shuffle = (array) => {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
};

const isValidPlacement = (grid, row, col, value) => {
  const blockRow = Math.floor(row / 3) * 3;
  const blockCol = Math.floor(col / 3) * 3;

  for (let index = 0; index < 9; index += 1) {
    if (grid[row][index] === value || grid[index][col] === value) {
      return false;
    }
  }

  for (let r = blockRow; r < blockRow + 3; r += 1) {
    for (let c = blockCol; c < blockCol + 3; c += 1) {
      if (grid[r][c] === value) {
        return false;
      }
    }
  }

  return true;
};

const findEmpty = (grid) => {
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      if (grid[row][col] === 0) {
        return { row, col };
      }
    }
  }
  return null;
};

/**
 * Fill the grid with a valid sudoku solution using backtracking.
 */
const solveGrid = (grid) => {
  const cell = findEmpty(grid);
  if (!cell) {
    return true;
  }

  const values = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  shuffle(values);

  for (const value of values) {
    if (isValidPlacement(grid, cell.row, cell.col, value)) {
      grid[cell.row][cell.col] = value;
      if (solveGrid(grid)) {
        return true;
      }
      grid[cell.row][cell.col] = 0;
    }
  }

  return false;
};

/**
 * Count solutions for the current grid state. Stops after finding more than one.
 */
const countSolutions = (grid, limit = 2) => {
  const cell = findEmpty(grid);
  if (!cell) {
    return 1;
  }

  let count = 0;
  for (let value = 1; value <= 9 && count < limit; value += 1) {
    if (isValidPlacement(grid, cell.row, cell.col, value)) {
      grid[cell.row][cell.col] = value;
      count += countSolutions(grid, limit);
      grid[cell.row][cell.col] = 0;
    }
  }

  return count;
};

/**
 * Remove cells from the solved grid while preserving a unique solution.
 */
const createPuzzle = (solution, clues) => {
  const puzzle = cloneGrid(solution);
  const positions = Array.from({ length: 81 }, (_, idx) => idx);
  shuffle(positions);

  const removalGoal = 81 - clues;
  let removed = 0;

  for (const position of positions) {
    if (removed >= removalGoal) {
      break;
    }

    const row = Math.floor(position / 9);
    const col = position % 9;
    const originalValue = puzzle[row][col];
    puzzle[row][col] = 0;

    const testGrid = cloneGrid(puzzle);
    if (countSolutions(testGrid) !== 1) {
      puzzle[row][col] = originalValue;
    } else {
      removed += 1;
    }
  }

  return puzzle;
};

/**
 * Build the complete puzzle state and render the grid.
 */
const initializePuzzle = (difficulty) => {
  const clues = difficultyClues[difficulty] || difficultyClues.medium;
  const baseGrid = createGrid();
  solveGrid(baseGrid);

  solutionGrid = cloneGrid(baseGrid);
  puzzleGrid = createPuzzle(solutionGrid, clues);
  originalGrid = cloneGrid(puzzleGrid);

  renderBoard();
  displayMessage(`Generated a ${difficulty} puzzle. Good luck!`, 'success');
};

const renderBoard = () => {
  sudokuBoard.innerHTML = '';

  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const wrapper = document.createElement('div');
      wrapper.className = 'cell';
      wrapper.dataset.row = row;
      wrapper.dataset.col = col;
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 1;
      input.inputMode = 'numeric';
      input.dataset.row = row;
      input.dataset.col = col;
      const notes = document.createElement('div');
      notes.className = 'notes';
      for (let i = 1; i <= 9; i += 1) {
        const s = document.createElement('span');
        s.textContent = '';
        s.dataset.n = i;
        notes.appendChild(s);
      }
      const candidates = document.createElement('div');
      candidates.className = 'candidates';
      candidates.textContent = '';

      if (puzzleGrid[row][col] !== 0) {
        input.value = puzzleGrid[row][col];
        input.disabled = true;
      } else {
        input.value = '';
        input.addEventListener('input', handleInputChange);
        input.addEventListener('focus', handleCellFocus);
        input.addEventListener('click', handleCellClick);
      }

      wrapper.appendChild(input);
      wrapper.appendChild(notes);
      wrapper.appendChild(candidates);
      sudokuBoard.appendChild(wrapper);
    }
  }
};

const getCurrentGrid = () => {
  const grid = createGrid();
  const inputs = sudokuBoard.querySelectorAll('input');
  inputs.forEach((input) => {
    const r = Number(input.dataset.row);
    const c = Number(input.dataset.col);
    const v = Number(input.value) || 0;
    grid[r][c] = v;
  });
  return grid;
};

const handleCellFocus = (e) => {
  if (showCandidates) {
    const input = e.target;
    const row = Number(input.dataset.row);
    const col = Number(input.dataset.col);
    const grid = getCurrentGrid();
    const cand = [];
    for (let n = 1; n <= 9; n += 1) {
      if (isValidPlacement(grid, row, col, n)) cand.push(n);
    }
    const wrapper = input.parentElement;
    const candidatesDiv = wrapper.querySelector('.candidates');
    candidatesDiv.textContent = cand.join(' ');
    wrapper.classList.add('show-candidates');
  }
};

const handleCellClick = (e) => {
  if (notesMode) {
    // when notes mode, focus behaves but we keep inputs empty
    const input = e.target;
    input.value = '';
  }
};

const handleInputChange = (event) => {
  const input = event.target;
  const rawValue = input.value.replace(/[^1-9]/g, '');
  input.value = rawValue;

  const row = Number(input.dataset.row);
  const col = Number(input.dataset.col);
  const cell = input.parentElement;
  cell.classList.remove('wrong');

  if (!rawValue) {
    // clear note if any
    const notesSpans = cell.querySelectorAll('.notes span');
    notesSpans.forEach(s => s.textContent = '');
    return;
  }

  if (notesMode) {
    // store notes in small overlay
    const notesSpans = cell.querySelectorAll('.notes span');
    notesSpans.forEach(s => s.textContent = '');
    for (const ch of rawValue) {
      const idx = Number(ch);
      if (idx >= 1 && idx <= 9) {
        const s = cell.querySelector(`.notes span[data-n="${idx}"]`);
        if (s) s.textContent = ch;
      }
    }
    input.value = '';
    displayMessage('Notes updated for cell.', 'success');
    return;
  }

  if (Number(rawValue) !== solutionGrid[row][col]) {
    cell.classList.add('wrong');
    displayMessage('Incorrect number in this cell. Red highlight shows the error.', 'error');
  }
};

const displayMessage = (text, type = '') => {
  feedback.textContent = text;
  feedback.className = 'feedback';
  if (type) {
    feedback.classList.add(type);
  }
};

const provideHint = () => {
  const emptyInputs = Array.from(sudokuBoard.querySelectorAll('input'))
    .filter((input) => !input.disabled && !input.value);

  if (emptyInputs.length === 0) {
    displayMessage('No empty cells available to hint. Try checking the board or generating a new game.', 'warning');
    return;
  }

  const randomIndex = Math.floor(Math.random() * emptyInputs.length);
  const hintInput = emptyInputs[randomIndex];
  const row = Number(hintInput.dataset.row);
  const col = Number(hintInput.dataset.col);
  hintInput.value = solutionGrid[row][col];
  hintInput.disabled = true;
  hintInput.parentElement.classList.remove('wrong');
  displayMessage('Hint added: one correct value has been filled in.', 'success');
};

const restoreOriginal = () => {
  puzzleGrid = cloneGrid(originalGrid);
  renderBoard();
  displayMessage('Puzzle has been reset to the starting board.', 'warning');
};

const verifySolution = () => {
  const inputs = sudokuBoard.querySelectorAll('input');
  let missing = false;
  let incorrect = false;

  inputs.forEach((input) => {
    const row = Number(input.dataset.row);
    const col = Number(input.dataset.col);
    const value = Number(input.value);
    const cell = input.parentElement;
    cell.classList.remove('wrong');

    if (!value) {
      missing = true;
      return;
    }

    if (value !== solutionGrid[row][col]) {
      incorrect = true;
      cell.classList.add('wrong');
    }
  });

  if (incorrect) {
    displayMessage('Some entries are wrong. Red cells need correction.', 'error');
    return;
  }

  if (missing) {
    displayMessage('The puzzle is not complete. Fill all empty cells first.', 'warning');
    return;
  }

  displayMessage('Well done! The puzzle is complete and correct.', 'success');
};

const attachListeners = () => {
  newGameBtn.addEventListener('click', () => initializePuzzle(difficultySelect.value));
  resetBtn.addEventListener('click', restoreOriginal);
  checkBtn.addEventListener('click', verifySolution);
  hintBtn.addEventListener('click', provideHint);
  if (notesToggle) notesToggle.addEventListener('change', (e) => { notesMode = e.target.checked; displayMessage(notesMode ? 'Notes mode ON' : 'Notes mode OFF'); });
  if (pauseToggle) pauseToggle.addEventListener('change', (e) => { paused = e.target.checked; setPaused(paused); });
  if (darkToggle) darkToggle.addEventListener('change', (e) => { document.body.classList.toggle('light-mode', e.target.checked); displayMessage(e.target.checked ? 'Light mode enabled' : 'Dark mode'); });
  if (candidatesToggle) candidatesToggle.addEventListener('change', (e) => { showCandidates = e.target.checked; displayMessage(showCandidates ? 'Candidates will show on focus' : 'Candidates disabled'); });
};

const setPaused = (on) => {
  const inputs = sudokuBoard.querySelectorAll('input');
  inputs.forEach(i => i.disabled = on || (originalGrid[Number(i.dataset.row)][Number(i.dataset.col)] !== 0));
  newGameBtn.disabled = on;
  resetBtn.disabled = on;
  checkBtn.disabled = on;
  hintBtn.disabled = on;
  displayMessage(on ? 'Game paused' : 'Game resumed', on ? 'warning' : '');
};

const init = () => {
  attachListeners();
  initializePuzzle(difficultySelect.value);
};

init();