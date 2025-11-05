// 定义PCIA和PCEA两种模式下的药品配置
const modeMedicines = {
  pcia: [
    { id: 1, name: "罗哌卡因", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 2, name: "甲氧氯普胺", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 3, name: "舒芬太尼", unit: "μg", defaultChecked: false, defaultValue: 0 },
    { id: 4, name: "昂丹司琼", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 5, name: "芬太尼", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 6, name: "曲马多", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 7, name: "其他", unit: "", defaultChecked: false, defaultValue: 0 }
  ],
  pcea: [
    { id: 1, name: "罗哌卡因", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 2, name: "甲氧氯普胺", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 3, name: "舒芬太尼", unit: "μg", defaultChecked: false, defaultValue: 0 },
    { id: 4, name: "昂丹司琼", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 5, name: "芬太尼", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 6, name: "曲马多", unit: "mg", defaultChecked: false, defaultValue: 0 },
    { id: 7, name: "其他", unit: "", defaultChecked: false, defaultValue: 0 }
  ]
};

// 当前模式 - 初始设为PCEA
let currentMode = "pcea";

// 动态渲染药品列表
function renderMedicineList(mode) {
  const listEl = document.getElementById("medicineList");
  listEl.innerHTML = "";
  
  const medicines = modeMedicines[mode];
  
  medicines.forEach((med) => {
    const medItem = document.createElement("div");
    medItem.className = "med-item";
    
    // 创建药品名称容器（固定宽度）
    const medNameContainer = document.createElement("div");
    medNameContainer.className = "med-name-container";
    
    const checkboxContainer = document.createElement("label");
    checkboxContainer.className = "flex items-center cursor-pointer select-none";
    
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `med${med.id}`;
    checkbox.className = "accent-blue-600";
    checkbox.checked = med.defaultChecked;
    
    const nameSpan = document.createElement("span");
    nameSpan.className = "truncate flex-1 font-medium";
    nameSpan.textContent = med.name;
    
    checkboxContainer.appendChild(checkbox);
    checkboxContainer.appendChild(nameSpan);
    
    medNameContainer.appendChild(checkboxContainer);
    
    // 创建剂量控制容器
    const doseControlContainer = document.createElement("div");
    doseControlContainer.className = "dose-control-container";
    
    // 创建剂量控制器组合（减号+输入框+加号）
    const doseControlsGroup = document.createElement("div");
    doseControlsGroup.className = "dose-controls-group";
    
    const minusBtn = document.createElement("button");
    minusBtn.className = "dose-btn minus";
    minusBtn.textContent = "-";
    minusBtn.dataset.id = med.id;
    
    const doseInput = document.createElement("input");
    doseInput.type = "number";
    doseInput.id = `dose${med.id}`;
    doseInput.className = "dose-input";
    doseInput.value = med.defaultValue;
    doseInput.min = "0";
    doseInput.step = "0.5";
    doseInput.disabled = !med.defaultChecked; // 根据选中状态设置禁用
    
    const plusBtn = document.createElement("button");
    plusBtn.className = "dose-btn plus";
    plusBtn.textContent = "+";
    plusBtn.dataset.id = med.id;
    plusBtn.disabled = !med.defaultChecked; // 根据选中状态设置禁用
    
    const unitSpan = document.createElement("span");
    unitSpan.className = "ml-2 text-gray-500 w-8 text-left text-sm";
    unitSpan.textContent = med.unit;
    
    // 将按钮和输入框添加到组合容器中
    doseControlsGroup.appendChild(minusBtn);
    doseControlsGroup.appendChild(doseInput);
    doseControlsGroup.appendChild(plusBtn);
    
    // 将组合容器和单位添加到控制容器中
    doseControlContainer.appendChild(doseControlsGroup);
    doseControlContainer.appendChild(unitSpan);
    
    // 将两个组件添加到药品项中
    medItem.appendChild(medNameContainer);
    medItem.appendChild(doseControlContainer);
    
    listEl.appendChild(medItem);
    
    // 添加事件监听
    checkbox.addEventListener("change", function() {
      // 只有选中时才能修改剂量
      const isChecked = this.checked;
      doseInput.disabled = !isChecked;
      minusBtn.disabled = !isChecked;
      plusBtn.disabled = !isChecked;
      
      // 更新组合容器的样式
      if (isChecked) {
        doseControlsGroup.style.opacity = '1';
      } else {
        doseControlsGroup.style.opacity = '0.5';
      }
      
      // 如果取消选中，将剂量重置为0
      if (!isChecked) {
        doseInput.value = 0;
      }
      
      updatePreview();
    });
    
    minusBtn.addEventListener("click", (e) => {
      const id = e.target.dataset.id;
      const input = document.getElementById(`dose${id}`);
      // 如果输入框为空，则默认为0
      let currentValue = input.value === "" ? 0 : parseFloat(input.value);
      // 确保值为有效数字，如果不是则默认为0
      if (isNaN(currentValue)) {
        currentValue = 0;
      }
      input.value = Math.max(0, currentValue - 0.5);
      updatePreview();
    });
    
    plusBtn.addEventListener("click", (e) => {
      const id = e.target.dataset.id;
      const input = document.getElementById(`dose${id}`);
      // 如果输入框为空，则默认为0
      let currentValue = input.value === "" ? 0 : parseFloat(input.value);
      // 确保值为有效数字，如果不是则默认为0
      if (isNaN(currentValue)) {
        currentValue = 0;
      }
      input.value = currentValue + 0.5;
      updatePreview();
    });
    
    doseInput.addEventListener("input", updatePreview);
    
    // 初始化禁用状态
    doseInput.disabled = !med.defaultChecked;
    minusBtn.disabled = !med.defaultChecked;
    plusBtn.disabled = !med.defaultChecked;
    
    // 初始化组合容器的样式
    if (!med.defaultChecked) {
      doseControlsGroup.style.opacity = '0.5';
    }
  });
  
  // 初始更新预览
  updatePreview();
}

// 更新标签预览
function updatePreview() {
  const previewArea = document.getElementById("previewArea");
  const medicines = modeMedicines[currentMode];
  
  // 上部内容（标题+病历号+药品）
  let topHTML = `<div style="font-weight: bold; text-align: center; margin-bottom: 10px;">`;
  topHTML += currentMode === "pcia" ? "PCIA" : "外周神经阻滞及PCEA";
  topHTML += `</div>`;
  
  topHTML += `<div style="margin-bottom: 5px;">病历号___________ 姓名___________</div>`;
  
  // 收集选中的药品
  let selectedMeds = [];
  medicines.forEach((med) => {
    const checkbox = document.getElementById(`med${med.id}`);
    const doseInput = document.getElementById(`dose${med.id}`);
    
    // 处理空值和无效值的情况
    let doseValue = 0;
    if (doseInput && doseInput.value !== "") {
      doseValue = parseFloat(doseInput.value);
      // 如果不是有效数字，则设为0
      if (isNaN(doseValue)) {
        doseValue = 0;
      }
    }
    
    // 需求：只要选中就展示药品名称及用量；
    // 用量为0时仅显示下划线；不为0时显示数字在下划线上方
    if (checkbox && checkbox.checked) {
      const unitText = med.unit ? ` ${med.unit}` : "";
      let medHTML = '';
      if (doseValue > 0) {
        // 数字显示在下划线上方，使用flex布局对齐
        medHTML = `<span style="display: inline-block; width: 120px;">${med.name}：</span><span class="dose-with-underline">${doseValue}</span>${unitText}`;
      } else {
        // 仅显示下划线占位（缩短下划线），使用flex布局对齐
        medHTML = `<span style="display: inline-block; width: 120px;">${med.name}：</span>______${unitText}`;
      }
      selectedMeds.push(medHTML);
    }
  });
  
  // 将药品显示为多列布局（超过5个药品时分两列）
  if (selectedMeds.length > 0) {
    if (selectedMeds.length > 5) {
      // 超过5个药品，分两列显示
      topHTML += `<div style="display: grid; grid-template-columns: 1fr 1fr; column-gap: 10px;">`;
      selectedMeds.forEach(medHTML => {
        topHTML += `<div>${medHTML}</div>`;
      });
      topHTML += `</div>`;
    } else {
      // 5个及以下，单列显示
      selectedMeds.forEach(medHTML => {
        topHTML += `<div>${medHTML}</div>`;
      });
    }
  }
  
  // 下部固定内容（速率、总量、液体名称、日期）- 永远下对齐
  let bottomHTML = '';
  if (currentMode === "pcea") {
    bottomHTML += `<div>速率___________ ml/h</div>`;
    bottomHTML += `<div>总量___________ ml</div>`;
  }
  
  bottomHTML += `<div>液体名称：0.9%氯化钠注射液总量：___________ ml</div>`;
  bottomHTML += `<div>日期：_____年_____月_____日</div>`;
  
  // 组合HTML，使用flex布局让底部内容下对齐
  previewArea.innerHTML = `
    <div style="display: flex; flex-direction: column; height: 100%;">
      <div style="flex: 1 1 auto; overflow: hidden;">${topHTML}</div>
      <div style="flex: 0 0 auto;">${bottomHTML}</div>
    </div>
  `;
}

// 模式切换功能
function setupModeTabs() {
  const pciaTab = document.getElementById("pciaTab");
  const pceaTab = document.getElementById("pceaTab");
  
  pciaTab.addEventListener("click", () => {
    currentMode = "pcia";
    pciaTab.className = "tab-active px-4 py-1.5 rounded-l-lg text-sm font-bold";
    pceaTab.className = "tab-inactive px-4 py-1.5 rounded-r-lg text-sm font-bold";
    renderMedicineList("pcia");
  });
  
  pceaTab.addEventListener("click", () => {
    currentMode = "pcea";
    pceaTab.className = "tab-active px-4 py-1.5 rounded-r-lg text-sm font-bold";
    pciaTab.className = "tab-inactive px-4 py-1.5 rounded-l-lg text-sm font-bold";
    renderMedicineList("pcea");
  });
}

// 重置功能
function setupResetButton() {
  const resetBtn = document.getElementById("resetBtn");
  
  resetBtn.addEventListener("click", () => {
    // 切换回PCEA模式
    currentMode = "pcea";
    const pciaTab = document.getElementById("pciaTab");
    const pceaTab = document.getElementById("pceaTab");
    pceaTab.className = "tab-active px-4 py-1.5 rounded-r-lg text-sm font-bold";
    pciaTab.className = "tab-inactive px-4 py-1.5 rounded-l-lg text-sm font-bold";
    
    // 重新渲染药品列表（所有药品不选中，剂量为0）
    renderMedicineList("pcea");
  });
}

// 打印功能
function setupPrintButton() {
  const printBtn = document.getElementById("printBtn");
  
  printBtn.addEventListener("click", () => {
    // 复制预览内容到打印区域
    const previewArea = document.getElementById("previewArea");
    const labelContent = document.getElementById("labelContent");
    labelContent.innerHTML = previewArea.innerHTML;
    
    // 显示打印区域
    const printArea = document.getElementById("printArea");
    printArea.classList.remove("hidden");
    
    // 执行打印
    window.print();
    
    // 打印后隐藏打印区域
    printArea.classList.add("hidden");
    
    // 这里可以添加弹开抽屉的代码（如果有硬件接口）
  });
}

// 退出功能
function setupExitButton() {
  const exitBtn = document.getElementById("exitBtn");
  
  exitBtn.addEventListener("click", () => {
    if (confirm("确定要退出系统吗？")) {
      // 在实际应用中，这里可以添加退出系统的代码
      window.close();
    }
  });
}

// 初始化应用
function initApp() {
  setupModeTabs();
  setupResetButton();
  setupPrintButton();
  setupExitButton();
  
  // 初始渲染PCEA模式
  renderMedicineList("pcea");
}

// DOM加载完成后初始化
document.addEventListener("DOMContentLoaded", initApp);
