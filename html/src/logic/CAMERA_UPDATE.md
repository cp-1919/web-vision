# InteractCamera 类更新说明

## 📝 修改内容

### 1. 更新 `enumerateDevices()` 方法

**新增功能：**
- 添加了 `backCamerasOnly` 参数（默认为 `true`）
- 自动筛选后置摄像头设备
- 支持通过设备标签识别后置摄像头

**筛选关键词：**
- `'back'`, `'rear'`, `'environment'`
- `'后置'`, `'背面'`
- `'primary'`, `'main'`, `'主摄像头'`

**参数：**
```javascript
async enumerateDevices(backCamerasOnly = true)
```

**返回值：**
- `backCamerasOnly = true`: 只返回后置摄像头
- `backCamerasOnly = false`: 返回所有摄像头

**使用示例：**
```javascript
const camera = new InteractCamera();
await camera.init();

// 获取后置摄像头（默认）
const backCameras = await camera.enumerateDevices(true);

// 获取所有摄像头
const allCameras = await camera.enumerateDevices(false);
```

### 2. 更新 `getAllCameraVideos()` 方法

**新增功能：**
- 添加了 `backCamerasOnly` 参数（默认为 `true`）
- 自动筛选并只获取后置摄像头的视频流
- 在约束中添加了 `facingMode: 'environment'` 确保使用后置摄像头
- 在返回的 `cameraInfo` 对象中添加了 `isBackCamera: true` 标记

**参数：**
```javascript
async getAllCameraVideos(backCamerasOnly = true)
```

**使用示例：**
```javascript
// 获取所有后置摄像头的视频流
const cameraVideos = await camera.getAllCameraVideos(true);

cameraVideos.forEach(cameraInfo => {
    console.log('设备ID:', cameraInfo.deviceId);
    console.log('标签:', cameraInfo.label);
    console.log('是否为后置摄像头:', cameraInfo.isBackCamera);
    console.log('video元素:', cameraInfo.video);
    console.log('stream对象:', cameraInfo.stream);
});
```

### 3. 新增辅助方法

#### `getAllCameras()`
获取所有摄像头（包括前置和后置）

```javascript
async getAllCameras() {
    return await this.enumerateDevices(false);
}
```

#### `getBackCameras()`
获取所有后置摄像头

```javascript
async getBackCameras() {
    return await this.enumerateDevices(true);
}
```

## 🚀 使用场景

### 场景 1: XR系统（推荐）
在XR系统中，通常需要使用后置摄像头来捕捉环境。

```javascript
const camera = new InteractCamera();
await camera.init();

// 获取后置摄像头进行手势检测
const backCameras = await camera.getBackCameras();

if (backCameras.length > 0) {
    await camera.play(
        (imageData) => { /* 图像回调 */ },
        (detectionResult) => { /* 手势检测回调 */ },
        backCameras[0].deviceId
    );
}
```

### 场景 2: 获取所有后置摄像头的视频流

```javascript
const cameraVideos = await camera.getAllCameraVideos(true);

cameraVideos.forEach(cameraInfo => {
    if (cameraInfo.video && cameraInfo.stream) {
        // 可以将 video 元素添加到 DOM 中
        document.body.appendChild(cameraInfo.video);
    }
});
```

### 场景 3: 手动筛选摄像头

```javascript
// 获取所有摄像头
const allCameras = await camera.getAllCameras();

// 手动筛选后置摄像头
const backCameras = allCameras.filter(device => {
    const label = device.label.toLowerCase();
    return label.includes('back') || label.includes('rear');
});

// 手动筛选前置摄像头
const frontCameras = allCameras.filter(device => {
    const label = device.label.toLowerCase();
    return label.includes('front') || label.includes('user');
});
```

## ⚠️ 注意事项

1. **设备标签可见性**
   - 在调用 `getUserMedia()` 之前，`device.label` 可能为空
   - 需要先请求摄像头权限才能看到完整的设备标签
   - 如果标签不可用，系统会保留该设备（默认行为）

2. **浏览器兼容性**
   - `facingMode: 'environment'` 在大多数现代浏览器中受支持
   - 如果不支持，系统会回退到指定 deviceId 的摄像头

3. **权限要求**
   - 需要用户授予摄像头权限
   - 在HTTPS或localhost环境下才能正常工作

4. **多摄像头设备**
   - 如果设备有多个后置摄像头，都会返回
   - 可以通过 `device.label` 区分不同的摄像头

## 📊 日志输出

修改后的代码会增加详细的日志输出：

```
所有视频设备: 3
后置摄像头设备: 2
后置摄像头列表: ["Back Camera", "Rear Camera"]
成功获取 2 个后置摄像头的视频流
```

## 🔄 向后兼容性

- `enumerateDevices()` 默认启用后置摄像头筛选（`backCamerasOnly = true`）
- 如果需要获取所有摄像头，调用 `enumerateDevices(false)` 或 `getAllCameras()`
- 现有的调用方式会自动筛选后置摄像头，符合XR系统的需求

## 📚 更多示例

参见 `camera-usage-example.js` 文件，其中包含完整的使用示例。
