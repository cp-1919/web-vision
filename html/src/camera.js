import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export class InteractCamera{
    video = document.createElement('video');
    canvas = document.createElement('canvas');
    context = undefined;
    stream = undefined;
    width = 0;
    height = 0;
    handLandmarker = undefined;
    async init() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({ video: true });
            this.video.srcObject = this.stream;
            const video = this.video;
            await new Promise(resolve=>video.addEventListener("loadeddata",resolve));
            this.width = video.videoWidth;
            this.height = video.videoHeight;
            this.canvas.width = this.width;
            this.canvas.height = this.height;
            this.context = this.canvas.getContext('2d');
            await video.play();
            const vision = await FilesetResolver.forVisionTasks("wasm");
            this.handLandmarker = await HandLandmarker.createFromOptions(
                vision,
                {
                    baseOptions: {
                        modelAssetPath: "hand_landmarker.task"
                    },
                    numHands: 2,
                    runningMode: "VIDEO",
                }
            );
        } catch (error) {
            throw error;
        }
    }

    async play(video_callback, detect_callback) {
        const {context, canvas, video} = this;
        const captureFrame = () =>{
            context.drawImage(video, 0, 0);
            video_callback(canvas.toDataURL('image/webp').split(',')[1]);
            
            // 获取手部检测结果
            const detectionResult = this.handLandmarker.detectForVideo(video, performance.now());
            
            // 将检测结果传递给Godot
            if (window.detect_callback && detectionResult) {
                const formattedData = this.formatDetectionData(detectionResult);
                window.detect_callback(formattedData);
            }
            
            // 调用原有的检测回调
            if (detect_callback) {
                detect_callback(detectionResult);
            }
            
            requestAnimationFrame(captureFrame);
        }
        captureFrame();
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
}
