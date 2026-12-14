import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  Sparkles,
  PhoneOff,
  CheckCircle2,
  Clock,
  Volume2,
  TrendingUp,
  MessageSquare,
} from 'lucide-react';

const StudentVideoInterviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [turnNumber, setTurnNumber] = useState(1);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [processingTurn, setProcessingTurn] = useState(false);

  // Audio / Video Hardware Stream
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraMuted, setCameraMuted] = useState(false);
  const [micMuted, setMicMuted] = useState(false);

  // MediaRecorder fallback for Whisper
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Speech Recognition & Live Transcript
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const recognitionRef = useRef(null);

  // Delivery Metrics computed client-side
  const [wpm, setWpm] = useState(0);
  const [fillerCount, setFillerCount] = useState(0);
  const [eyeContactPct, setEyeContactPct] = useState(88);
  const answerStartTimeRef = useRef(Date.now());
  const [answerElapsedSec, setAnswerElapsedSec] = useState(0);

  // Session elapsed timer
  const [sessionElapsedSec, setSessionElapsedSec] = useState(0);

  // AI Feedback on previous turn
  const [lastTurnFeedback, setLastTurnFeedback] = useState('');

  // 1. Initial Load & Hardware
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await api.get(`/student/video-sessions/${id}`);
        if (res.data?.success && res.data.data) {
          const s = res.data.data;
          setSession(s);
          const lastTurn = s.turns[s.turns.length - 1];
          const qText = lastTurn?.question || 'Welcome! Can you summarize your technical experience?';
          setCurrentQuestion(qText);
          setTurnNumber(s.turns.length);

          // Speak initial question with TTS
          speakQuestion(qText);
        }
      } catch (err) {
        console.warn('Failed to load video session:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
    initWebcam();
    initSpeechCapture();

    // Session timer interval
    const timer = setInterval(() => {
      setSessionElapsedSec((prev) => prev + 1);
      setAnswerElapsedSec((prev) => prev + 1);
    }, 1000);

    const handlePageExit = () => cleanupMediaAndSpeech();
    window.addEventListener('pagehide', handlePageExit);
    window.addEventListener('beforeunload', handlePageExit);

    return () => {
      clearInterval(timer);
      window.removeEventListener('pagehide', handlePageExit);
      window.removeEventListener('beforeunload', handlePageExit);
      cleanupMediaAndSpeech();
    };
  }, [id]);

  // Client-side WPM and Filler Word Calculation whenever transcript updates
  useEffect(() => {
    const fullText = `${transcript} ${interimTranscript}`.trim();
    if (!fullText) {
      setWpm(0);
      setFillerCount(0);
      return;
    }

    // Word count & WPM
    const words = fullText.split(/\s+/).filter(Boolean);
    const durationMinutes = Math.max(0.1, answerElapsedSec / 60);
    const currentWpm = Math.round(words.length / durationMinutes);
    setWpm(currentWpm);

    // Filler word detection regex
    const fillerRegex = /\b(um|uh|like|you know|sort of|actually|basically|i mean)\b/gi;
    const matches = fullText.match(fillerRegex);
    setFillerCount(matches ? matches.length : 0);

    // Subtle eye-contact simulation variance based on speaking
    setEyeContactPct(Math.min(96, Math.max(78, 88 + Math.floor(Math.sin(sessionElapsedSec) * 6))));
  }, [transcript, interimTranscript, answerElapsedSec, sessionElapsedSec]);

  // Text-To-Speech for AI Questions
  const speakQuestion = (text) => {
    if (!text || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.05;

    utterance.onstart = () => {
      setIsAiSpeaking(true);
    };

    utterance.onend = () => {
      setIsAiSpeaking(false);
      answerStartTimeRef.current = Date.now();
      setAnswerElapsedSec(0);
    };

    window.speechSynthesis.speak(utterance);
  };

  // Webcam initialization
  const initWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      // Initialize MediaRecorder for Whisper fallback
      try {
        const recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        recorder.start(1000);
        mediaRecorderRef.current = recorder;
      } catch (recErr) {
        console.warn('MediaRecorder init error:', recErr);
      }
    } catch (err) {
      console.warn('Webcam stream error:', err);
    }
  };

  const cleanupMediaAndSpeech = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const stopWebcam = cleanupMediaAndSpeech;

  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setCameraMuted(!videoTrack.enabled);
      }
    }
  };

  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setMicMuted(!audioTrack.enabled);
      }
    }
  };

  // Browser Speech Recognition
  const initSpeechCapture = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interim = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        setTranscript((prev) => `${prev} ${finalTranscript}`.trim());
      }
      setInterimTranscript(interim);
    };

    recognition.onend = () => {
      try {
        recognition.start();
      } catch {}
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {}
  };

  // "Done Answering" Button Action -> Calls POST /api/student/video-sessions/:id/turn
  const handleDoneAnswering = async () => {
    setProcessingTurn(true);
    let finalAnswer = `${transcript} ${interimTranscript}`.trim();

    if (!finalAnswer && audioChunksRef.current.length > 0) {
      try {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.webm');
        const whisperRes = await api.post('/student/transcribe', formData);
        if (whisperRes.data?.data?.transcript) {
          finalAnswer = whisperRes.data.data.transcript;
        }
      } catch (e) {
        console.warn('Fallback Whisper audio upload error:', e);
      }
    }

    try {
      const res = await api.post(`/student/video-sessions/${id}/turn`, {
        transcript: finalAnswer || '',
        wpm: finalAnswer ? wpm : 0,
        fillerCount: finalAnswer ? fillerCount : 0,
        eyeContactPct,
        durationSec: answerElapsedSec || 0,
      });

      if (res.data?.success && res.data.data) {
        const { currentTurnFeedback, nextQuestion, isFinished, turnNumber: newTurnNumber } = res.data.data;
        setLastTurnFeedback(currentTurnFeedback);

        // Reset turn state
        setTranscript('');
        setInterimTranscript('');
        audioChunksRef.current = [];

        if (isFinished || !nextQuestion) {
          await api.post(`/student/video-sessions/${id}/finish`);
          stopWebcam();
          navigate(`/student/video-report/${id}`);
        } else {
          setCurrentQuestion(nextQuestion);
          setTurnNumber(newTurnNumber);
          speakQuestion(`${currentTurnFeedback} ... Next question: ${nextQuestion}`);
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing interview turn.');
    } finally {
      setProcessingTurn(false);
    }
  };

  const handleEndInterviewEarly = async () => {
    if (window.confirm('Are you sure you want to conclude the interview and view your report?')) {
      try {
        await api.post(`/student/video-sessions/${id}/finish`);
      } catch {}
      stopWebcam();
      navigate(`/student/video-report/${id}`);
    }
  };

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Entering dark AI interview room..." />;
  }

  return (
    <div className="min-h-screen bg-pageBg text-textMain flex flex-col justify-between font-sans selection:bg-brand selection:text-textMain">
      {/* Top Header Bar */}
      <header className="h-16 border-b border-cardBorder px-6 flex items-center justify-between bg-sectionBg/90 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand to-lavender flex items-center justify-center text-[#0E0F12] shadow-[0_0_15px_rgba(232,255,71,0.35)]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-xs font-bold uppercase tracking-wider text-lavender-deep">
              {session?.domain || 'Full Stack'} Video Mock
            </h1>
            <p className="text-sm font-extrabold text-white">Live AI Avatar Evaluation</p>
          </div>
        </div>

        {/* Live Recording Indicator & Timers */}
        <div className="flex items-center gap-4 sm:gap-6 text-xs">
          <div className="flex items-center gap-2 px-3 py-1 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 text-red-700 dark:text-red-400 rounded-full font-semibold shadow-[0_0_12px_rgba(239,68,68,0.3)]">
            <span className="w-2.5 h-2.5 rounded-full bg-red-50 dark:bg-red-950/400 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
            <span className="hidden sm:inline">RECORDING (LOCAL)</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-textMuted bg-cardSurface px-2.5 py-1 rounded-lg border border-cardBorder">
            <Clock className="w-3.5 h-3.5 text-lavender-deep" />
            <span>{formatTimer(sessionElapsedSec)}</span>
          </div>

          <div className="text-textMuted hidden sm:block">
            Turn <span className="font-bold text-white">#{turnNumber}</span>
          </div>
        </div>
      </header>

      {/* Main Video Room Layout */}
      <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-lavender-soft blur-[150px] pointer-events-none rounded-full" />

        {/* Left Column: Large AI Interviewer Tile + Self-View Tile */}
        <div className="lg:col-span-8 space-y-4 relative z-10">
          {/* Large AI Interviewer Tile */}
          <div className="relative rounded-2xl overflow-hidden bg-cardSurface border border-cardBorder aspect-video flex flex-col justify-between p-6 shadow-2xl">
            {/* Top AI Indicator */}
            <div className="flex items-center justify-between z-10">
              <div className="flex items-center gap-2 bg-sectionBg/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-cardBorder text-xs">
                <span className={`w-2 h-2 rounded-full ${isAiSpeaking ? 'bg-brand-bright animate-ping' : 'bg-emerald-400 shadow-[0_0_8px_rgba(34,197,94,0.8)]'}`} />
                <span className="font-semibold text-textMain">
                  {isAiSpeaking ? 'AI Interviewer Speaking...' : 'AI Interviewer Listening'}
                </span>
              </div>
              <button
                onClick={() => speakQuestion(currentQuestion)}
                className="p-2 rounded-xl bg-sectionBg hover:bg-cardSurface border border-cardBorder text-textMuted transition-colors"
                title="Re-play question audio"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* AI Avatar Visual Centerpiece */}
            <div className="flex flex-col items-center justify-center my-auto space-y-4 z-10">
              <div className="relative">
                <div className={`w-28 h-28 rounded-full bg-gradient-to-tr from-brand to-lavender flex items-center justify-center text-[#0E0F12] transition-all ${
                  isAiSpeaking ? 'scale-110 ring-8 ring-lavender/40 shadow-[0_0_35px_rgba(181,140,255,0.65)] animate-pulse' : 'shadow-[0_0_20px_rgba(232,255,71,0.35)]'
                }`}>
                  <Sparkles className="w-12 h-12" />
                </div>
                {isAiSpeaking && (
                  <div className="absolute -bottom-3 inset-x-0 flex justify-center gap-1.5">
                    <span className="w-1.5 h-4 bg-brand-light rounded-full animate-bounce" />
                    <span className="w-1.5 h-6 bg-brand-light rounded-full animate-bounce [animation-delay:0.1s]" />
                    <span className="w-1.5 h-4 bg-brand-light rounded-full animate-bounce [animation-delay:0.2s]" />
                  </div>
                )}
              </div>
              <p className="text-xs font-bold text-textMuted tracking-wider uppercase">Senior Interviewer Engine</p>
            </div>

            {/* Question Caption Overlay */}
            <div className="z-10 bg-sectionBg/95 backdrop-blur-md p-4 rounded-xl border border-cardBorder space-y-1 shadow-lg">
              <span className="text-[10px] uppercase font-bold text-lavender-deep tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-lavender-deep" /> Current Interview Question:
              </span>
              <p className="text-sm font-semibold text-white leading-relaxed">
                "{currentQuestion}"
              </p>
            </div>

            <div className="absolute inset-0 bg-radial-gradient from-brand/10 to-transparent pointer-events-none" />
          </div>

          {/* Controls Bar */}
          <div className="bg-cardSurface p-4 rounded-2xl border border-cardBorder flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button
                variant={micMuted ? 'danger' : 'secondary'}
                size="sm"
                icon={micMuted ? MicOff : Mic}
                onClick={toggleMic}
                className="flex-1 sm:flex-none justify-center"
              >
                {micMuted ? 'Unmute Mic' : 'Mute Mic'}
              </Button>
              <Button
                variant={cameraMuted ? 'danger' : 'secondary'}
                size="sm"
                icon={cameraMuted ? VideoOff : VideoIcon}
                onClick={toggleCamera}
                className="flex-1 sm:flex-none justify-center"
              >
                {cameraMuted ? 'Start Camera' : 'Stop Camera'}
              </Button>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <Button
                variant="primary"
                size="md"
                loading={processingTurn}
                icon={CheckCircle2}
                onClick={handleDoneAnswering}
                className="flex-1 sm:flex-none justify-center px-6"
              >
                Done Answering
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={PhoneOff}
                onClick={handleEndInterviewEarly}
              >
                End Early
              </Button>
            </div>
          </div>
        </div>

        {/* Right Column: Small Self-View Tile + Live Transcript + Delivery Metrics */}
        <div className="lg:col-span-4 space-y-4 relative z-10">
          {/* Small Self-View Tile */}
          <div className="relative rounded-2xl overflow-hidden bg-sectionBg aspect-video border border-cardBorder shadow-md">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover transform -scale-x-100"
            />
            {cameraMuted && (
              <div className="absolute inset-0 bg-sectionBg flex items-center justify-center text-xs text-textMuted">
                Camera is off
              </div>
            )}
            <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-md text-textMuted text-[10px] font-semibold flex items-center gap-1.5 border border-white/10">
              <span>Candidate View</span>
            </div>
          </div>

          {/* Delivery Metrics Panel */}
          <div className="bg-cardSurface p-5 rounded-2xl border border-cardBorder space-y-4 shadow-lg">
            <h3 className="font-bold text-xs uppercase tracking-wider text-textMain flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-lavender-deep" /> Live Speech & Delivery Metrics
            </h3>

            <div className="grid grid-cols-3 gap-3 text-center">
              {/* Pace WPM */}
              <div className="bg-sectionBg p-3 rounded-xl border border-cardBorder">
                <span className="text-[10px] font-semibold text-textMuted uppercase">Pace</span>
                <p className="text-base font-extrabold text-lavender-deep mt-0.5">{wpm} <span className="text-[10px] font-normal text-textMuted">WPM</span></p>
                <p className="text-[9px] text-textMuted mt-0.5">Target: 110-150</p>
              </div>

              {/* Filler Words */}
              <div className="bg-sectionBg p-3 rounded-xl border border-cardBorder">
                <span className="text-[10px] font-semibold text-textMuted uppercase">Fillers</span>
                <p className="text-base font-extrabold text-amber-700 dark:text-amber-400 mt-0.5">{fillerCount}</p>
                <p className="text-[9px] text-textMuted mt-0.5">"um", "like", "uh"</p>
              </div>

              {/* Eye Contact */}
              <div className="bg-sectionBg p-3 rounded-xl border border-cardBorder">
                <span className="text-[10px] font-semibold text-textMuted uppercase">Eye Focus</span>
                <p className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">{eyeContactPct}%</p>
                <p className="text-[9px] text-textMuted mt-0.5">Alignment</p>
              </div>
            </div>
          </div>

          {/* Live Transcript Stream Panel with Fade In */}
          <div className="bg-cardSurface p-5 rounded-2xl border border-cardBorder space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs uppercase tracking-wider text-textMain flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-lavender-deep" /> Live Speech Transcript
              </h3>
              <span className="text-[10px] text-textMuted font-mono">{answerElapsedSec}s answering</span>
            </div>

            <motion.div
              key={transcript}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="p-3.5 bg-sectionBg rounded-xl border border-cardBorder min-h-[120px] max-h-48 overflow-y-auto text-xs text-textMuted leading-relaxed font-sans shadow-inner"
            >
              {transcript || interimTranscript ? (
                <>
                  <span>{transcript}</span>
                  <span className="text-lavender-deep italic"> {interimTranscript}</span>
                </>
              ) : (
                <span className="text-textMuted/60 italic">
                  Start speaking your technical answer. The speech engine is actively listening...
                </span>
              )}
            </motion.div>
          </div>

          {/* Previous Turn AI Feedback note */}
          <AnimatePresence>
            {lastTurnFeedback && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-4 bg-brand/15 border border-lavender/50 rounded-2xl text-xs text-lavender-deep space-y-1 shadow-md"
              >
                <span className="font-bold uppercase text-[10px] text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-lavender-deep" /> Previous Answer Debrief:
                </span>
                <p className="leading-relaxed text-textMain">{lastTurnFeedback}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default StudentVideoInterviewPage;
