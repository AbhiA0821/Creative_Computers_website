import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  Mic,
  RefreshCw,
  Smartphone,
} from 'lucide-react';
import { checkTestDeviceEligibility } from '@/utils/deviceChecks';
import { loadProctorAiMonitor, ProctorAiMonitor } from '@/utils/proctorAi';

interface DeviceCheckStepProps {
  candidateName: string;
  starting: boolean;
  startError?: string;
  onBack: () => void;
  onStartTest: (resources: { stream: MediaStream; monitor: ProctorAiMonitor }) => void;
}

export const DeviceCheckStep: React.FC<DeviceCheckStepProps> = ({
  candidateName,
  starting,
  startError,
  onBack,
  onStartTest,
}) => {
  const [eligibility, setEligibility] = useState(() => checkTestDeviceEligibility());
  const [cameraOk, setCameraOk] = useState(false);
  const [micOk, setMicOk] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [faceDetected, setFaceDetected] = useState(false);
  const [modelsReady, setModelsReady] = useState(false);
  const [loadingModels, setLoadingModels] = useState(false);
  const [mediaError, setMediaError] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const monitorRef = useRef<ProctorAiMonitor | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const handedOffRef = useRef(false);

  useEffect(() => {
    const onResize = () => setEligibility(checkTestDeviceEligibility());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const stopResources = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const requestDevices = async () => {
    if (!eligibility.allowed) return;
    stopResources();
    setMediaError('');
    setCameraOk(false);
    setMicOk(false);
    setFaceDetected(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;

      const hasVideo = stream.getVideoTracks().some((t) => t.readyState === 'live');
      const hasAudio = stream.getAudioTracks().some((t) => t.readyState === 'live');
      setCameraOk(hasVideo);
      setMicOk(hasAudio);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      // Live mic level meter
      if (hasAudio && typeof AudioContext !== 'undefined') {
        const ctx = new AudioContext();
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          if (!audioCtxRef.current) return;
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
          setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
          requestAnimationFrame(tick);
        };
        tick();
      }

      if (!monitorRef.current) {
        setLoadingModels(true);
        const monitor = await loadProctorAiMonitor();
        monitorRef.current = monitor;
        setModelsReady(true);
        setLoadingModels(false);
      } else {
        setModelsReady(true);
      }
    } catch {
      setMediaError(
        'Camera and/or microphone access was denied or no device was found. Click the lock/camera icon in your browser address bar, select "Allow" for both Camera and Microphone, then click Retry Check.'
      );
      setLoadingModels(false);
    }
  };

  useEffect(() => {
    if (eligibility.allowed) {
      requestDevices();
    }
    return () => {
      if (!handedOffRef.current) {
        stopResources();
      } else if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eligibility.allowed]);

  // Periodic face check until user starts the test
  useEffect(() => {
    if (!cameraOk || !modelsReady || !monitorRef.current) return;
    let active = true;
    const timer = window.setInterval(async () => {
      if (!active || !videoRef.current || !monitorRef.current) return;
      try {
        const ok = await monitorRef.current.analyzeFaceOnly(videoRef.current);
        if (active) setFaceDetected(ok);
      } catch {
        // Ignore single transient frame decode error
      }
    }, 900);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [cameraOk, modelsReady]);

  const allChecksPassed =
    eligibility.allowed && cameraOk && micOk && modelsReady && faceDetected && Boolean(streamRef.current);

  const handleLaunch = () => {
    if (!allChecksPassed || !streamRef.current || !monitorRef.current) return;
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    handedOffRef.current = true;
    onStartTest({
      stream: streamRef.current,
      monitor: monitorRef.current,
    });
  };

  if (!eligibility.allowed) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-white border border-red-200 p-6 sm:p-8 shadow-sm space-y-4 text-center">
        <Smartphone className="w-12 h-12 text-[#D8403C] mx-auto" />
        <h2 className="font-heading text-xl font-bold text-[#0A1A3F]">
          Browser Not Supported
        </h2>
        <p className="text-sm text-[#334766] leading-relaxed">{eligibility.reason}</p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1A3F]"
        >
          Back to Rules
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#0B5FB5]/15 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0B5FB5]">
            Pre-Test Hardware Check
          </p>
          <h2 className="font-heading text-xl font-bold text-[#0A1A3F]">
            Welcome, {candidateName}
          </h2>
        </div>
        <button
          type="button"
          onClick={requestDevices}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0B5FB5]/25 text-xs font-semibold text-[#0B5FB5] hover:bg-[#F4F8FF]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Check</span>
        </button>
      </div>

      {mediaError && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-[#A1201D] space-y-2"
        >
          <p className="font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Camera &amp; Microphone Required</span>
          </p>
          <p>{mediaError}</p>
        </div>
      )}

      {startError && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm font-medium text-[#A1201D]"
        >
          {startError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="rounded-2xl overflow-hidden bg-[#061230] border border-white/15 aspect-video relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />
          {!cameraOk && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/75 text-xs gap-2 p-4 text-center">
              <Camera className="w-8 h-8 text-[#29B6FF]" />
              <span>Waiting for camera permission...</span>
            </div>
          )}
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/12 px-4 py-3">
            <span className="font-semibold text-[#0A1A3F] flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#0B5FB5]" />
              <span>Device Compatibility (Desktop &amp; Mobile)</span>
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/12 px-4 py-3">
            <span className="font-semibold text-[#0A1A3F] flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#0B5FB5]" />
              <span>Camera Connected</span>
            </span>
            {cameraOk ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <span className="text-xs font-semibold text-amber-700">Pending</span>
            )}
          </div>

          <div className="rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/12 px-4 py-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0A1A3F] flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#0B5FB5]" />
                <span>Microphone Level</span>
              </span>
              {micOk ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <span className="text-xs font-semibold text-amber-700">Pending</span>
              )}
            </div>
            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-[#0B5FB5] transition-all duration-100"
                style={{ width: `${micLevel}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#F4F8FF] border border-[#0B5FB5]/12 px-4 py-3">
            <span className="font-semibold text-[#0A1A3F]">
              {loadingModels ? 'Loading On-Device AI Models...' : 'Single Face Detected'}
            </span>
            {loadingModels ? (
              <Loader2 className="w-5 h-5 text-[#0B5FB5] animate-spin" />
            ) : faceDetected ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <span className="text-xs font-semibold text-amber-700">Look at camera</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
        <button
          type="button"
          onClick={() => {
            stopResources();
            onBack();
          }}
          className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#0A1A3F] hover:bg-slate-50"
        >
          Back
        </button>

        <button
          type="button"
          disabled={!allChecksPassed || starting}
          onClick={handleLaunch}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-primary-red text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed press-feedback"
        >
          {starting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{starting ? 'Starting Assessment...' : 'Start Test (Enter Fullscreen)'}</span>
        </button>
      </div>
    </div>
  );
};
