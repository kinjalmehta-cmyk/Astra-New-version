/** Code on the two walls between the piles while data moves down (text from the Figma file). */
export const WALLS: string[][] = [
  `  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 9px;
  border-bottom: 1px solid #dce9f5;
  font-size: 9px;
  letter-spacing: 1px;
}

.live-dot {
  width: 6px;
  height: 6px;
  background: #22a477;
  border-radius: 50%;
  box-shadow: 0 0 8px #22a477;
  animation: blink 1s infinite;
}

.log-line {
  white-space: nowrap;
  animation: appear 0.3s ease;
}

const logs = [
  "[TEST] Checking authentication",
  "[PASS] Checks completed",
  "[EXPLOIT] Validating weakness",
  "[VALIDATE] Reviewing evidence",
  "[DONE] Stage completed"
];`,
  `  border-radius: 50%;
  box-shadow: 0 0 8px #22a477;
  animation: blink 1s infinite;
}

.console-status {
  margin-left: auto;
  color: #269a70;
}

.console-content {
  padding: 12px 15px;
  height: 145px;
  overflow: hidden;
  font-size: 10px;
  line-height: 1.8;
}

function addLog() {
  const line = createLine();
  line.className = "log-line";
  line.textContent = logs[index];
  consoleBox.appendChild(line);
  index = (index + 1) % logs.length;
  setTimeout(addLog, 650);
}

setTimeout(addLog, 500);`,
].map((code) => code.split('\n'));

/** Characters per column and columns per wall. */
export const CHARS = 8;
export const COLUMNS = 5;
/** Where each column's text starts and ends inside its 30 lines, so the front edge is ragged. */
export const EDGES = [
  [0, 86],
  [10, 96],
  [4, 78],
  [14, 100],
  [7, 90],
];
