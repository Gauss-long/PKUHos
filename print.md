# 打印机集成指南

本文档说明如何将本系统与外部打印机进行集成，包括所有需要修改的代码位置和接口说明。

---

## 1. 打印功能入口

**文件位置**: `main.js` 第 286-304 行

```javascript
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
```

### 需要修改的位置

**第 301 行**: `window.print();`
- 当前使用浏览器默认打印对话框
- 需要替换为实际打印机 API 调用

**第 303 行**: 注释位置
- 添加钱箱/抽屉控制代码
- 添加打印机状态检查

---

## 2. 打印内容获取

### 打印数据来源

**HTML 容器**: `index.html` 第 334-336 行

```html
<!-- 打印区域 -->
<div id="printArea" class="hidden">
  <div id="labelContent"></div>
</div>
```

### 获取打印内容的方法

```javascript
// 方式1: 获取 HTML 内容
const labelContent = document.getElementById("labelContent");
const htmlContent = labelContent.innerHTML;

// 方式2: 获取纯文本内容
const textContent = labelContent.innerText;

// 方式3: 获取结构化数据
const previewArea = document.getElementById("previewArea");
// 可以从 DOM 解析出标签的各个字段
```

---

## 3. 打印样式配置

**文件位置**: `index.html` 第 10-34 行

```css
/* -------- 打印纸尺寸 75 mm × 50 mm -------- */
@page {
  size: 75mm 50mm;
  margin: 0;
}

/* 打印时仅保留标签区域，其余全部隐藏 */
@media print {
  body * {
    display: none !important;
  }
  #printArea,
  #printArea * {
    display: block !important;
  }
  #printArea {
    width: 75mm;
    margin: 0;
    font-size: 10pt;
    font-family: "SimSun", serif;
  }
  /* 支持打印区域的两列布局 */
  #printArea div[style*="grid-template-columns"] {
    display: grid !important;
  }
  #printArea div[style*="flex"] {
    display: flex !important;
  }
}
```

### 关键参数

- **纸张尺寸**: 75mm × 50mm
- **字体**: SimSun (宋体)
- **字号**: 10pt
- **布局**: 支持单列/两列自适应（超过5个药品自动两列）

---

## 4. 集成方案建议

### 方案A: 使用打印机 SDK

```javascript
// 在 setupPrintButton() 函数中替换 window.print()
async function setupPrintButton() {
  const printBtn = document.getElementById("printBtn");
  
  printBtn.addEventListener("click", async () => {
    const labelContent = document.getElementById("labelContent");
    
    try {
      // 1. 获取打印内容
      const content = labelContent.innerHTML;
      
      // 2. 调用打印机 SDK
      await YourPrinterSDK.print({
        content: content,
        paperSize: { width: 75, height: 50, unit: 'mm' },
        font: 'SimSun',
        fontSize: 10
      });
      
      // 3. 打印成功后弹开钱箱
      await YourPrinterSDK.openDrawer();
      
      alert('打印成功！');
    } catch (error) {
      console.error('打印失败:', error);
      alert('打印失败: ' + error.message);
    }
  });
}
```

### 方案B: 使用 Electron 桌面应用

如果使用 Electron 封装为桌面应用：

```javascript
// 在 main.js 的 setupPrintButton() 中
const { ipcRenderer } = require('electron');

printBtn.addEventListener("click", () => {
  const content = document.getElementById("labelContent").innerHTML;
  
  // 发送打印请求到主进程
  ipcRenderer.send('print-label', {
    html: content,
    printerName: '你的打印机名称'
  });
});

// 在 Electron 主进程中
ipcMain.on('print-label', (event, data) => {
  const win = new BrowserWindow({ show: false });
  win.loadURL(`data:text/html,${data.html}`);
  win.webContents.on('did-finish-load', () => {
    win.webContents.print({
      silent: true,
      printBackground: false,
      deviceName: data.printerName
    });
  });
});
```

### 方案C: 使用热敏打印机指令（ESC/POS）

```javascript
// 转换 HTML 为 ESC/POS 指令
async function printToThermalPrinter() {
  const content = document.getElementById("labelContent").innerText;
  
  // 构建 ESC/POS 指令
  const commands = [
    '\x1B\x40',        // 初始化
    '\x1B\x61\x01',    // 居中对齐
    '\x1B\x21\x10',    // 字体加大
    content,           // 打印内容
    '\x1B\x64\x03',    // 走纸3行
    '\x1D\x56\x00'     // 切纸
  ];
  
  // 发送到打印机（具体方式取决于连接方式：USB/串口/网络）
  await sendToPrinter(commands.join(''));
  
  // 弹开钱箱 (ESC/POS 指令)
  await sendToPrinter('\x1B\x70\x00\x19\xFF');
}
```

---

## 5. 打印数据结构

当前系统生成的标签内容包含以下信息：

### PCEA 模式
```
外周神经阻滞及PCEA

病历号___________ 姓名___________

[选中的药品列表，可能是单列或两列]
药品名：用量 单位

速率___________ ml/h
总量___________ ml
液体名称：0.9%氯化钠注射液总量：___________ ml
日期：_____年_____月_____日
```

### PCIA 模式
```
PCIA

病历号___________ 姓名___________

[选中的药品列表，可能是单列或两列]
药品名：用量 单位

液体名称：0.9%氯化钠注射液总量：___________ ml
日期：_____年_____月_____日
```

---

## 6. 常见打印机接口

### USB 打印机
- 使用 WebUSB API 或 Electron 的 USB 模块
- 需要打印机驱动或直接发送 ESC/POS 指令

### 网络打印机
- 通过 HTTP/Socket 发送打印任务
- 需要打印机 IP 地址和端口

### 串口打印机
- 使用 Web Serial API 或 Electron 的 SerialPort 模块
- 需要指定 COM 端口和波特率

### 蓝牙打印机
- 使用 Web Bluetooth API
- 需要配对和连接流程

---

## 7. 错误处理建议

在集成打印功能时，建议添加以下错误处理：

```javascript
try {
  // 1. 检查打印机连接状态
  if (!await isPrinterConnected()) {
    throw new Error('打印机未连接');
  }
  
  // 2. 检查纸张状态
  if (!await hasPaper()) {
    throw new Error('打印机缺纸');
  }
  
  // 3. 执行打印
  await executePrint(content);
  
  // 4. 等待打印完成
  await waitForPrintComplete();
  
  // 5. 弹开钱箱
  await openDrawer();
  
} catch (error) {
  console.error('打印错误:', error);
  alert(`打印失败: ${error.message}\n请检查打印机状态`);
}
```

---

## 8. 测试建议

1. **预览功能**: 确保屏幕预览与实际打印效果一致
2. **多药品测试**: 测试 1-7 个药品的单列/两列切换
3. **边界测试**: 测试长药品名、大数字用量的显示
4. **纸张尺寸**: 确认 75mm×50mm 的标签纸兼容性
5. **字体显示**: 确认中文字体和特殊字符（μg）正常显示

---

## 9. 联系与支持

如有技术问题，请参考：
- 打印机厂商提供的 SDK 文档
- ESC/POS 指令参考手册
- Electron 打印 API 文档

---

**最后更新**: 2025年11月5日
