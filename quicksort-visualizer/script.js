// Quicksort Visualizer
class QuicksortVisualizer {
  constructor() {
    this.array = [];
    this.arrayContainer = document.getElementById("arrayContainer");
    this.sizeInput = document.getElementById("sizeInput");
    this.speedInput = document.getElementById("speedInput");
    this.sizeValue = document.getElementById("sizeValue");
    this.speedValue = document.getElementById("speedValue");
    this.stats = document.getElementById("stats");
    this.generateBtn = document.getElementById("generateBtn");
    this.startBtn = document.getElementById("startBtn");
    this.resetBtn = document.getElementById("resetBtn");
    this.arrayInput = document.getElementById("arrayInput");
    this.loadArrayBtn = document.getElementById("loadArrayBtn");
    this.stepsLog = document.getElementById("stepsLog");
    this.clearStepsBtn = document.getElementById("clearStepsBtn");
    this.autoScrollToggle = document.getElementById("autoScrollToggle");
    
    // Process display elements
    this.stepCounter = document.getElementById("stepCounter");
    this.pivotValue = document.getElementById("pivotValue");
    this.leftPointer = document.getElementById("leftPointer");
    this.rightPointer = document.getElementById("rightPointer");
    this.currentOp = document.getElementById("currentOp");

    this.comparisons = 0;
    this.swaps = 0;
    this.steps = 0;
    this.isSorting = false;
    this.sortedIndices = new Set();
    this.stepNumber = 0;

    this.setupEventListeners();
    this.addStepLog("initialized", "📌 Ready! Choose an input method above to begin");
  }

  setupEventListeners() {
    this.generateBtn.addEventListener("click", () => this.generateArray());
    this.startBtn.addEventListener("click", () => this.startSorting());
    this.resetBtn.addEventListener("click", () => this.resetArray());
    this.loadArrayBtn.addEventListener("click", () => this.loadCustomArray());
    this.clearStepsBtn.addEventListener("click", () => this.clearStepsLog());

    this.sizeInput.addEventListener("input", (e) => {
      this.sizeValue.textContent = e.target.value;
    });

    this.speedInput.addEventListener("input", (e) => {
      this.speedValue.textContent = (101 - e.target.value) + "ms";
    });
  }

  updateArrayDisplay() {
    const display = document.getElementById("arrayDisplay");
    display.textContent = this.array.join(", ");
  }

  loadCustomArray() {
    const input = this.arrayInput.value.trim();
    if (!input) {
      alert("Please enter an array (comma-separated values)");
      return;
    }

    try {
      const parsedArray = input
        .split(",")
        .map((val) => {
          const num = parseInt(val.trim());
          if (isNaN(num)) throw new Error("Invalid number");
          return num;
        })
        .filter((val) => val > 0);

      if (parsedArray.length === 0) {
        alert("Please enter valid positive numbers");
        return;
      }

      this.array = parsedArray;
      this.comparisons = 0;
      this.swaps = 0;
      this.steps = 0;
      this.stepNumber = 0;
      this.sortedIndices.clear();
      this.isSorting = false;
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Start Sorting";
      this.resetProcessDisplay();
      this.updateArrayDisplay();
      this.clearStepsLog();
      this.addStepLog("initialized", `✓ Array loaded successfully: [${this.array.join(", ")}] | Size: ${this.array.length}`);
      this.render();
      this.updateStats("Ready");
    } catch (error) {
      alert("Invalid input! Please use comma-separated numbers (e.g., 64, 34, 25)");
    }
  }

  generateArray() {
    const size = parseInt(this.sizeInput.value);
    this.array = Array.from({ length: size }, () => Math.floor(Math.random() * 100) + 1);
    this.comparisons = 0;
    this.swaps = 0;
    this.steps = 0;
    this.stepNumber = 0;
    this.sortedIndices.clear();
    this.isSorting = false;
    this.startBtn.disabled = false;
    this.startBtn.textContent = "Start Sorting";
    this.resetProcessDisplay();
    this.updateArrayDisplay();
    this.clearStepsLog();
    this.addStepLog("generated", `✓ Generated random array of size ${size}: [${this.array.join(", ")}]`);
    this.render();
    this.updateStats("Ready");
  }

  resetArray() {
    this.comparisons = 0;
    this.swaps = 0;
    this.steps = 0;
    this.stepNumber = 0;
    this.sortedIndices.clear();
    this.isSorting = false;
    this.startBtn.disabled = false;
    this.startBtn.textContent = "Start Sorting";
    this.resetProcessDisplay();
    this.clearStepsLog();
    this.addStepLog("reset", "⟲ Array reset to initial state - Ready for new sort");
    this.render();
    this.updateStats("Ready");
  }

  resetProcessDisplay() {
    this.stepCounter.textContent = "0";
    this.pivotValue.textContent = "-";
    this.leftPointer.textContent = "-";
    this.rightPointer.textContent = "-";
    this.currentOp.textContent = "-";
  }

  updateProcessDisplay(step, pivot, left, right, operation) {
    this.stepCounter.textContent = step;
    this.pivotValue.textContent = pivot >= 0 ? this.array[pivot] : "-";
    this.leftPointer.textContent = left >= 0 ? `Index ${left} (${this.array[left]})` : "-";
    this.rightPointer.textContent = right >= 0 ? `Index ${right} (${this.array[right]})` : "-";
    this.currentOp.textContent = operation;
  }

  addStepLog(type, message) {
    this.stepNumber++;
    const entry = document.createElement("div");
    entry.className = `step-entry ${type}`;
    
    entry.innerHTML = `
      <span class="step-number">Step ${this.stepNumber}</span>
      <span class="step-operation">${message}</span>
    `;
    
    this.stepsLog.appendChild(entry);

    if (this.autoScrollToggle.checked) {
      this.stepsLog.scrollTop = this.stepsLog.scrollHeight;
    }
  }

  clearStepsLog() {
    this.stepsLog.innerHTML = "";
    this.stepNumber = 0;
  }

  render(highlightIndices = { pivot: -1, comparing: [], sorted: [] }) {
    this.arrayContainer.innerHTML = "";
    const maxValue = Math.max(...this.array);

    this.array.forEach((value, index) => {
      const bar = document.createElement("div");
      bar.className = "array-bar";

      const heightPercent = (value / maxValue) * 100;
      bar.style.height = `${heightPercent}%`;

      if (highlightIndices.sorted.includes(index) || this.sortedIndices.has(index)) {
        bar.classList.add("sorted");
      } else if (index === highlightIndices.pivot) {
        bar.classList.add("pivot");
      } else if (highlightIndices.comparing.includes(index)) {
        bar.classList.add("comparing");
      } else {
        bar.classList.add("default");
      }

      this.arrayContainer.appendChild(bar);
    });
  }

  updateStats(status) {
    this.stats.textContent = `Comparisons: ${this.comparisons} | Swaps: ${this.swaps} | Status: ${status}`;
  }

  getAnimationDelay() {
    return 101 - parseInt(this.speedInput.value);
  }

  async sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async startSorting() {
    this.isSorting = true;
    this.startBtn.disabled = true;
    this.generateBtn.disabled = true;
    this.loadArrayBtn.disabled = true;
    this.resetBtn.disabled = true;
    this.sizeInput.disabled = true;
    this.arrayInput.disabled = true;

    this.comparisons = 0;
    this.swaps = 0;
    this.steps = 0;
    this.sortedIndices.clear();
    this.resetProcessDisplay();
    this.clearStepsLog();
    
    this.addStepLog("initialized", `🚀 Starting Quicksort Algorithm on: [${this.array.join(", ")}]`);
    this.addStepLog("initialized", `📊 Array Size: ${this.array.length} elements`);
    await this.sleep(this.getAnimationDelay());

    await this.quickSort(0, this.array.length - 1);

    this.sortedIndices = new Set(Array.from({ length: this.array.length }, (_, i) => i));
    this.render({ pivot: -1, comparing: [], sorted: Array.from(this.sortedIndices) });
    this.updateStats("Completed!");
    this.updateProcessDisplay(this.steps, -1, -1, -1, "Sorting Complete!");
    this.addStepLog("sorted", `✅ SORTING COMPLETE! Final array: [${this.array.join(", ")}]`);
    this.addStepLog("sorted", `📈 Total Comparisons: ${this.comparisons} | Total Swaps: ${this.swaps}`);

    this.isSorting = false;
    this.startBtn.disabled = false;
    this.generateBtn.disabled = false;
    this.loadArrayBtn.disabled = false;
    this.resetBtn.disabled = false;
    this.sizeInput.disabled = false;
    this.arrayInput.disabled = false;
    this.startBtn.textContent = "Start Sorting";
  }

  async quickSort(low, high) {
    if (low < high) {
      this.addStepLog("initialized", `→ RECURSION CALL: Sorting subarray range [${low}...${high}] with ${high - low + 1} elements: [${this.array.slice(low, high + 1).join(", ")}]`);
      await this.sleep(this.getAnimationDelay() / 2);
      
      const pi = await this.partition(low, high);
      
      this.addStepLog("partition", `✓ Partition complete. Pivot value ${this.array[pi]} placed at index ${pi}`);
      await this.sleep(this.getAnimationDelay() / 2);

      if (low < pi - 1) {
        this.addStepLog("initialized", `→ Recursing LEFT: Sort elements [${low}...${pi - 1}] that are smaller than pivot ${this.array[pi]}`);
        await this.quickSort(low, pi - 1);
      } else if (low === pi - 1) {
        this.sortedIndices.add(low);
        this.addStepLog("sorted", `✓ Left partition done: Single element [${low}]`);
      }

      if (pi + 1 < high) {
        this.addStepLog("initialized", `→ Recursing RIGHT: Sort elements [${pi + 1}...${high}] that are larger than pivot ${this.array[pi]}`);
        await this.quickSort(pi + 1, high);
      } else if (pi + 1 === high) {
        this.sortedIndices.add(high);
        this.addStepLog("sorted", `✓ Right partition done: Single element [${high}]`);
      }
    } else if (low === high) {
      this.sortedIndices.add(low);
      this.steps++;
      this.addStepLog("sorted", `✓ Base case: Single element arr[${low}]=${this.array[low]} is already sorted`);
    }
  }

  async partition(low, high) {
    const pivot = this.array[high];
    let i = low - 1;

    this.updateProcessDisplay(this.steps, high, -1, -1, `Partitioning [${low}...${high}]`);
    this.addStepLog("partition", `════════════════════════════════════════`);
    this.addStepLog("partition", `🔷 PARTITION PHASE: Range [${low}...${high}], Elements: [${this.array.slice(low, high + 1).join(", ")}]`);
    this.addStepLog("partition", `🎯 Pivot chosen: arr[${high}] = ${pivot}`);
    this.addStepLog("partition", `📍 Left pointer (i) starts at: ${i} (before range) | Right pointer (j) starts at: ${low}`);
    await this.sleep(this.getAnimationDelay());

    for (let j = low; j < high; j++) {
      this.comparisons++;
      this.steps++;
      this.updateStats("Sorting...");

      this.updateProcessDisplay(this.steps, high, i + 1, j, `Compare arr[${j}]=${this.array[j]} vs Pivot=${pivot}`);
      
      const comparison = this.array[j] < pivot;
      this.addStepLog("compare", `➤ Step ${this.steps}: COMPARE arr[${j}]=${this.array[j]} ${comparison ? "✓ < " : "✗ ≥ "} ${pivot}`);

      this.render({
        pivot: high,
        comparing: [j, i + 1],
        sorted: Array.from(this.sortedIndices)
      });

      await this.sleep(this.getAnimationDelay());

      if (comparison) {
        i++;
        this.updateProcessDisplay(this.steps, high, i, j, `Moving left pointer to ${i}`);
        this.addStepLog("swap", `   ↦ MOVE pointer: Increment i to ${i}, then swap arr[${i}] ↔ arr[${j}]`);
        await this.swap(i, j);
      } else {
        this.addStepLog("compare", `   ↦ No swap needed, continue to next element`);
      }
    }

    this.updateProcessDisplay(this.steps, high, i + 1, high, `Final swap: Pivot to partition point`);
    this.addStepLog("partition", `🔄 FINAL SWAP: Move pivot arr[${high}]=${pivot} to its correct position at arr[${i + 1}]`);
    await this.swap(i + 1, high);
    this.sortedIndices.add(i + 1);
    this.steps++;
    this.addStepLog("partition", `✓ Pivot ${pivot} is now in final position at index ${i + 1}`);
    this.addStepLog("partition", `   Left partition [${low}...${i}] (smaller values) | Right partition [${i + 2}...${high}] (larger values)`);

    return i + 1;
  }

  async swap(i, j) {
    const temp = this.array[i];
    this.array[i] = this.array[j];
    this.array[j] = temp;
    this.swaps++;

    this.render({
      pivot: -1,
      comparing: [i, j],
      sorted: Array.from(this.sortedIndices)
    });

    await this.sleep(this.getAnimationDelay());
  }
}

// Initialize visualizer when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new QuicksortVisualizer();
});