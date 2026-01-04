import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export class InteractCamera{
    video = document.createElement('video');
    canvas = document.createElement('canvas');
    context = undefined;
    stream = undefined;
    width = 0;
    height = 0;
    handLandmarker = undefined;
    devices = [];
    currentDeviceId = null;
    allCameraVideos = []; // 存储所有摄像头视频流
    // 初始化摄像头设备
    async init() {
        try {
            // 初始化 handLandmarker（只初始化一次）
            if (!this.handLandmarker) {
                const vision = await FilesetResolver.forVisionTasks("wasm");
                this.handLandmarker = await HandLandmarker.createFromOptions(
                    vision,
                    {
                        baseOptions: {
                            modelAssetPath: "hand_landmarker.task",
                            delegate: "GPU",
                        },
                        numHands: 2,
                        runningMode: "VIDEO",
                    }
                );
                console.log('HandLandmarker 初始化完成');
            }
        } catch (error) {
            console.error('初始化失败:', error);
            throw error;
        }
    }

    // 选择摄像头并启动播放
    async play(video_callback, detect_callback, deviceId = null) {
        try {

            // 如果指定了设备ID，先停止之前的流并切换设备
            if (deviceId && deviceId !== this.currentDeviceId) {
                console.log('已切换到摄像头:', deviceId);
            } else if (!this.stream) {
                console.log('使用默认摄像头启动');
            }

            // 构建视频约束
            const constraints = { video: {} };
            if (deviceId) {
                constraints.video.deviceId = { exact: deviceId };
                this.currentDeviceId = deviceId;
            } else {
                constraints.video = true; // 使用默认摄像头
            }

            // 停止之前的流
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
            }

            // 获取新的视频流
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = this.stream;

            // 等待视频加载
            await new Promise(resolve => this.video.addEventListener("loadeddata", resolve));

            // 设置canvas尺寸
            this.width = this.video.videoWidth;
            this.height = this.video.videoHeight;
            this.canvas.width = this.width;
            this.canvas.height = this.height;

            // 获取canvas上下文
            this.context = this.canvas.getContext('2d');

            console.log(`视频流设置完成: ${this.width}x${this.height}`);

            // 启动视频播放
            await this.video.play();

            // 开始渲染循环
            const {context, canvas, video, handLandmarker} = this;
            const lastVideoTime = -1;
            const captureFrame = () =>{
                context.drawImage(video, 0, 0);
                video_callback(canvas.toDataURL('image/webp').split(',')[1]);

                let startTimeMs = performance.now();
                let results;
                if (lastVideoTime !== video.currentTime) {
                    results = handLandmarker.detectForVideo(video, startTimeMs);
                }
                // 将检测结果传递给Godot
                const formattedData = this.formatDetectionData(results);
                console.log('Detection result:', results.landmarks); // 调试日志
                detect_callback(results);

                requestAnimationFrame(captureFrame);
            }
            captureFrame();
        } catch (error) {
            console.error('Error during play loop:', error);
            throw error;
        }
    }

    formatDetectionData(detectionResult) {
        if (!detectionResult || !detectionResult.landmarks) {
            return null;
        }

        // 格式化数据以便Godot可以处理
        const formattedData = {
            timestamp: Date.now(),
            hands: []
        };

        // 处理每个检测到的手
        detectionResult.landmarks.forEach((landmarks, index) => {
            const handData = {
                index: index,
                landmarks: landmarks.map(point => ({
                    x: point.x,
                    y: point.y,
                    z: point.z || 0,
                    visibility: point.visibility || 1.0
                })),
                worldLandmarks: [],
                handedness: null
            };

            // 添加世界坐标关键点
            if (detectionResult.worldLandmarks && detectionResult.worldLandmarks[index]) {
                handData.worldLandmarks = detectionResult.worldLandmarks[index].map(point => ({
                    x: point.x,
                    y: point.y,
                    z: point.z,
                    visibility: point.visibility || 1.0
                }));
            }

            // 添加手性信息
            if (detectionResult.handedness && detectionResult.handedness[index]) {
                handData.handedness = detectionResult.handedness[index][0]?.categoryName || 'Unknown';
                handData.handednessScore = detectionResult.handedness[index][0]?.score || 0;
            }

            formattedData.hands.push(handData);
        });

        return formattedData;
    }

    // 获取所有摄像头（包括前置和后置）
    async getAllCameras() {
        return await this.enumerateDevices(false);
    }

    // 获取所有后置摄像头
    async getBackCameras() {
        return await this.enumerateDevices(true);
    }

    // 枚举所有视频设备（筛选后置摄像头）
    async enumerateDevices(backCamerasOnly = true) {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            let videoDevices = devices.filter(device => device.kind === 'videoinput');

            if (backCamerasOnly) {
                // 筛选后置摄像头
                const backCameraKeywords = [
                    'back', 'rear', 'environment', '后置', '背面',
                    'primary', 'main', '主摄像头'
                ];

                this.devices = videoDevices.filter(device => {
                    const label = device.label.toLowerCase();
                    // 检查设备标签是否包含后置摄像头关键词
                    const hasBackCameraKeyword = backCameraKeywords.some(keyword =>
                        label.includes(keyword)
                    );

                    // 如果没有标签（未授予权限），暂时保留，后续可以通过其他方式筛选
                    if (!device.label) {
                        console.log('设备标签不可用，可能需要先请求权限');
                        return true;
                    }

                    return hasBackCameraKeyword;
                });

                console.log('所有视频设备:', videoDevices.length);
                console.log('后置摄像头设备:', this.devices.length);
                console.log('后置摄像头列表:', this.devices.map(d => d.label || d.deviceId));
            } else {
                this.devices = videoDevices;
                console.log('所有视频设备:', this.devices);
            }

            return this.devices;
        } catch (error) {
            console.error('Error enumerating devices:', error);
            this.devices = [];
            return [];
        }
    }

    // 获取所有后置摄像头及其对应的video元素
    async getAllCameraVideos(backCamerasOnly = true) {
        try {
            // 清理之前的视频流（如果存在）
            await this.stopAllCameraVideos();

            // 确保设备列表已更新
            await this.enumerateDevices(backCamerasOnly);

            const cameraVideos = [];

            // 为每个后置摄像头创建video元素并获取视频流
            for (const device of this.devices) {
                try {
                    const video = document.createElement('video');
                    const constraints = {
                        audio: false,
                        video: {
                            deviceId: { exact: device.deviceId },
                            facingMode: 'environment' // 优先使用后置摄像头
                        }
                    };

                    const stream = await navigator.mediaDevices.getUserMedia(constraints);
                    video.srcObject = stream;
                    video.muted = true; // 静音以允许自动播放
                    await new Promise(resolve => video.addEventListener("loadeddata", resolve));
                    await video.play();

                    const cameraInfo = {
                        deviceId: device.deviceId,
                        label: device.label || `Camera ${cameraVideos.length + 1}`,
                        video: video,
                        stream: stream,
                        isBackCamera: true
                    };

                    cameraVideos.push(cameraInfo);
                    this.allCameraVideos.push(cameraInfo);
                } catch (error) {
                    console.warn(`无法访问后置摄像头 ${device.deviceId}:`, error);
                    // 即使某个摄像头无法访问，也添加到列表中（不带video元素）
                    const cameraInfo = {
                        deviceId: device.deviceId,
                        label: device.label || `Camera ${cameraVideos.length + 1}`,
                        video: null,
                        stream: null,
                        isBackCamera: true,
                        error: error.message
                    };

                    cameraVideos.push(cameraInfo);
                    this.allCameraVideos.push(cameraInfo);
                }
            }

            console.log(`成功获取 ${cameraVideos.length} 个后置摄像头的视频流`);
            return cameraVideos;
        } catch (error) {
            console.error('获取所有后置摄像头视频时出错:', error);
            throw error;
        }
    }

    // 终止所有摄像头视频流并清理内存
    async stopAllCameraVideos() {
        if (this.allCameraVideos.length === 0) {
            return;
        }

        for (const cameraInfo of this.allCameraVideos) {
            try {
                // 停止MediaStream的所有track
                if (cameraInfo.stream) {
                    cameraInfo.stream.getTracks().forEach(track => {
                        track.stop();
                        console.log(`已停止摄像头 ${cameraInfo.deviceId} 的视频流`);
                    });
                }

                // 清理video元素的srcObject
                if (cameraInfo.video) {
                    cameraInfo.video.srcObject = null;
                }
            } catch (error) {
                console.warn(`清理摄像头 ${cameraInfo.deviceId} 时出错:`, error);
            }
        }

        // 清空数组以释放引用
        this.allCameraVideos = [];
        console.log('所有摄像头视频流已清理完毕');
    }
}
