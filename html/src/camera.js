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
            detect_callback(this.handLandmarker.detectForVideo(video, performance.now()));
            requestAnimationFrame(captureFrame);
        }
        captureFrame();
    }
}