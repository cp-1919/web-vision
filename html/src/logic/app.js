import { CameraSelector } from '../ui/camera-selector.js';
import { LoadingContainer } from '../ui/loading-container.js';
import { applyGlobalStyles } from '../ui/global-styles.js';
import { InteractCamera } from './camera.js';

/**
 * @typedef {Object} GodotConfig
 * @property {string} canvas - Canvas element ID
 * @property {string} mainLoopType - Main loop type
 * @property {Array<string>} args - Command line arguments
 * @property {Object} canvasResizePolicy - Canvas resize policy
 * @property {function(string):void} onPrint - Print callback
 * @property {function(string):void} onPrintError - Print error callback
 */

/**
 * Engine - Godot 引擎类（由 Godot Web SDK 注入的全局对象）
 * @global
 * @class
 */

export class CameraApp {
  constructor(engine) {
    this.engine = engine;
    this.godotConfig = null;
    this.testCam = null;
    this.videoElement = null;
    this.loadingContainer = null;
    this.cameraSelector = null;
    this.isFullscreen = false;
    this.gameStarted = false;
    this.selectedCameraId = null;

    // 应用全局样式
    applyGlobalStyles();

    // 构造函数中自动启动应用
    this.start();
  }

  async start() {
    // 创建并显示加载界面
    this.loadingContainer = document.createElement('loading-container');
    this.loadingContainer.message = '加载中...';
    document.body.appendChild(this.loadingContainer);

    // 等待 DOM 加载完成
    await new Promise(resolve => {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', resolve);
      }
    });

    try {
      // 获取 Canvas 元素
      this.videoElement = document.getElementById('canvas');

      // 初始化时隐藏 canvas 元素
      if (this.videoElement) {
        this.videoElement.style.display = 'none';
        this.videoElement.style.visibility = 'hidden';
      }

      // 启动 Godot 引擎（Engine 实例已从构造函数传入）
      if (this.engine) {
        await this.engine.startGame();
      }

      // 创建摄像头实例
      this.testCam = new InteractCamera();

      // 直接执行初始化函数
      await this.testCam.init();

      // 加载完成后，显示摄像头选择界面
      this.loadingContainer.remove();
      await this.showCameraSelection();

      this.gameStarted = true;
    } catch (error) {
      console.error('游戏加载失败:', error);
      if (this.loadingContainer) {
        this.loadingContainer.message = '加载失败，请刷新页面';
      }
      throw error;
    }
  }

  // 显示摄像头选择界面
  async showCameraSelection() {
    this.cameraSelector = document.createElement('camera-selector');
    document.body.appendChild(this.cameraSelector);

    // 监听摄像头选择事件
    this.cameraSelector.addEventListener('camera-selected', async (event) => {
      this.selectedCameraId = event.detail.cameraId;
      await this.selectCamera(this.selectedCameraId);
    });

    // 加载摄像头列表
    await this.loadCameras();
  }

  // 加载摄像头列表
  async loadCameras() {
    if (!this.testCam) return;

    this.cameraSelector.isLoading = true;
    this.cameraSelector.requestUpdate();

    try {
      const availableCameras = await this.testCam.getAllCameraVideos();
      this.cameraSelector.availableCameras = availableCameras;
      this.cameraSelector.isLoading = false;
      this.cameraSelector.requestUpdate();
    } catch (error) {
      console.error('获取摄像头列表失败:', error);
      this.cameraSelector.isLoading = false;
      this.cameraSelector.availableCameras = [];
      this.cameraSelector.requestUpdate();
    }
  }

  // 选择摄像头后直接启动应用
  async selectCamera(cameraId) {
    console.log('选择摄像头:', cameraId);

    try {
      // 移除选择界面
      this.cameraSelector.remove();

      // 启动摄像头
      await this.testCam.play(
        window.camera_callback,
        (_result) => {
          // 处理检测结果
        },
        cameraId
      );

      console.log('摄像头已启动');

      // 进入全屏模式
      this.videoElement.style.display = 'block';
      // 添加全屏类名
      document.body.classList.add('fullscreen');
      // 确保 canvas 元素可见
      if (this.videoElement) {
        this.videoElement.style.visibility = 'visible';
      }
      await this.requestFullScreen(this.videoElement);

    } catch (error) {
      console.error('初始化失败:', error);
      alert('初始化失败，请重新选择摄像头');
      // 重新显示选择界面
      this.selectedCameraId = null;
      await this.showCameraSelection();
    }
  }

  // 请求全屏
  async requestFullScreen(element) {
    if (element.requestFullscreen) {
      await element.requestFullscreen();
    } else if (element.mozRequestFullScreen) {
      await element.mozRequestFullScreen();
    } else if (element.webkitRequestFullscreen) {
      await element.webkitRequestFullscreen();
    } else if (element.msRequestFullscreen) {
      await element.msRequestFullscreen();
    }

    // 尝试锁定横屏方向
    if (screen.orientation && screen.orientation.lock) {
      try {
        await screen.orientation.lock('landscape');
        console.log('已锁定为横屏');
      } catch (err) {
        console.log('横屏锁定失败:', err);
      }
    }

    this.isFullscreen = true;
  }

  // 退出全屏
  async exitFullScreen() {
    if (document.exitFullscreen) {
      await document.exitFullscreen();
    } else if (document.mozCancelFullScreen) {
      await document.mozCancelFullScreen();
    } else if (document.webkitExitFullscreen) {
      await document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
      await document.msExitFullscreen();
    }

    this.isFullscreen = false;
  }

  // 设置全屏变化监听
  setupFullscreenListener() {
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) {
        // 退出全屏
        this.isFullscreen = false;
        document.body.classList.remove('fullscreen');
        // 隐藏 canvas 元素
        if (this.videoElement) {
          this.videoElement.style.display = 'none';
          this.videoElement.style.visibility = 'hidden';
        }

        // 如果游戏已启动，允许重新选择摄像头
        if (this.gameStarted) {
          this.selectedCameraId = null;
          this.showCameraSelection();
        }
      } else {
        this.isFullscreen = true;
      }
    });
  }

  // 获取应用状态
  getStatus() {
    return {
      testCam: this.testCam,
      videoElement: this.videoElement,
      isFullscreen: this.isFullscreen,
      gameStarted: this.gameStarted,
      selectedCameraId: this.selectedCameraId
    };
  }

  // 销毁应用
  destroy() {
    if (this.cameraSelector) {
      this.cameraSelector.remove();
    }
    if (this.loadingContainer) {
      this.loadingContainer.remove();
    }
  }
}
