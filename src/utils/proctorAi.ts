export interface FrameAnalysisResult {
  faceCount: number;
  faceDetected: boolean;
  headTurnedAway: boolean;
  prohibitedObject: 'cell phone' | 'book' | null;
  prohibitedConfidence: number;
}

export interface ProctorAiMonitor {
  analyzeFrame: (video: HTMLVideoElement, includeObjects?: boolean) => Promise<FrameAnalysisResult>;
  analyzeFaceOnly: (video: HTMLVideoElement) => Promise<boolean>;
  dispose: () => void;
}

/**
 * Lazy-loads TensorFlow.js, BlazeFace, and COCO-SSD from self-hosted /public/models/*.
 * Runs 100% locally in the student's browser. Zero frames or video ever leave the device.
 */
export async function loadProctorAiMonitor(): Promise<ProctorAiMonitor> {
  const [tf, blazeface, cocoSsd] = await Promise.all([
    import('@tensorflow/tfjs'),
    import('@tensorflow-models/blazeface'),
    import('@tensorflow-models/coco-ssd'),
  ]);

  await tf.ready();

  const [faceModel, objectModel] = await Promise.all([
    blazeface.load({
      modelUrl: '/models/blazeface/model.json',
      maxFaces: 5,
      scoreThreshold: 0.7,
    }),
    cocoSsd.load({
      base: 'lite_mobilenet_v2',
      modelUrl: '/models/coco-ssd/model.json',
    }),
  ]);

  const checkHeadTurn = (landmarks: unknown): boolean => {
    if (!Array.isArray(landmarks) || landmarks.length < 3) return false;
    const rightEye = landmarks[0] as [number, number] | undefined;
    const leftEye = landmarks[1] as [number, number] | undefined;
    const nose = landmarks[2] as [number, number] | undefined;
    if (!rightEye || !leftEye || !nose) return false;
    const eyeDist = Math.abs(leftEye[0] - rightEye[0]);
    if (eyeDist < 8) return false;
    const midEyeX = (rightEye[0] + leftEye[0]) / 2;
    const ratio = Math.abs(nose[0] - midEyeX) / eyeDist;
    return ratio > 0.45;
  };

  return {
    async analyzeFaceOnly(video: HTMLVideoElement): Promise<boolean> {
      if (video.readyState < 2 || video.videoWidth === 0) return false;
      const faces = await faceModel.estimateFaces(video, false);
      return faces.length === 1;
    },

    async analyzeFrame(video: HTMLVideoElement, includeObjects = true): Promise<FrameAnalysisResult> {
      if (video.readyState < 2 || video.videoWidth === 0) {
        return {
          faceCount: 0,
          faceDetected: false,
          headTurnedAway: false,
          prohibitedObject: null,
          prohibitedConfidence: 0,
        };
      }

      const faces = await faceModel.estimateFaces(video, false);
      const faceCount = faces.length;
      const headTurnedAway =
        faceCount === 1 ? checkHeadTurn((faces[0] as { landmarks?: unknown }).landmarks) : false;

      let prohibitedObject: 'cell phone' | 'book' | null = null;
      let prohibitedConfidence = 0;

      if (includeObjects) {
        const predictions = await objectModel.detect(video, 10, 0.55);
        for (const p of predictions) {
          if ((p.class === 'cell phone' || p.class === 'book') && p.score >= 0.6) {
            if (p.score > prohibitedConfidence) {
              prohibitedObject = p.class;
              prohibitedConfidence = p.score;
            }
          }
        }
      }

      return {
        faceCount,
        faceDetected: faceCount > 0,
        headTurnedAway,
        prohibitedObject,
        prohibitedConfidence,
      };
    },

    dispose() {
      // Models are released on route unmount cleanly; tensors auto-cleaned by TFJS estimate/detect
    },
  };
}
