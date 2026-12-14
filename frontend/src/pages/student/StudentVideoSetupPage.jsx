import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import {
  Video,
  Camera,
  Mic,
  Shield,
  Sparkles,
  Play,
  AlertCircle,
  FileText,
} from 'lucide-react';

const StudentVideoSetupPage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Setup options
  const [domain, setDomain] = useState('Web Development');
  const [companyStyle, setCompanyStyle] = useState('Google Style (Systems & Scalability)');
  const [difficulty, setDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState(4);
  const [recordingConsent, setRecordingConsent] = useState(true);

  // Hardware check state
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micVolume, setMicVolume] = useState(0);

  // Resume upload state
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeError, setResumeError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/student/profile');
        if (res.data?.success) {
          setProfile(res.data.data);
          if (res.data.data.resumeData?.domain) {
            setDomain(res.data.data.resumeData.domain);
          }
        }
      } catch (err) {
        console.warn('Failed to fetch profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();

    // Start camera & mic preview
    initHardwareCheck();

    const handlePageExit = () => stopHardware();
    window.addEventListener('pagehide', handlePageExit);
    window.addEventListener('beforeunload', handlePageExit);

    return () => {
      window.removeEventListener('pagehide', handlePageExit);
      window.removeEventListener('beforeunload', handlePageExit);
      stopHardware();
    };
  }, []);

  const initHardwareCheck = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: true,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setMicActive(true);

      // Web Audio API volume meter
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateMeter = () => {
        if (!audioContextRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        setMicVolume(Math.min(100, Math.round((avg / 128) * 100)));
        requestAnimationFrame(updateMeter);
      };
      updateMeter();
    } catch (err) {
      console.warn('Media hardware check error:', err.message);
      setErrorMsg('Camera or microphone access denied or not found. You can still test with simulated audio & video.');
    }
  };

  const stopHardware = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setCameraActive(false);
    setMicActive(false);
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingResume(true);
    setResumeError('');
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/student/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        const profRes = await api.get('/student/profile');
        if (profRes.data?.success) {
          setProfile(profRes.data.data);
        }
      } else {
        const msg = res.data?.message || 'Resume upload failed.';
        setResumeError(msg);
        alert(msg);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Resume upload failed. Please check your connection and try again.';
      setResumeError(msg);
      alert(msg);
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleStartInterview = async () => {
    if (!recordingConsent) {
      alert('Please check the recording consent acknowledgment before launching.');
      return;
    }

    setStarting(true);
    try {
      const res = await api.post('/student/video-sessions', {
        domain,
        company: companyStyle,
        difficulty,
        questionCount: parseInt(questionCount, 10),
        recordingConsent,
      });

      if (res.data?.success && res.data.data?.session) {
        stopHardware();
        navigate(`/student/video-room/${res.data.data.session._id}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to initialize video interview.');
      setStarting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 w-full p-4 sm:p-6 space-y-4 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              AI Video Interview <span className="text-gradient-brand">Room Setup</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Calibrate your camera, confirm audio input levels, and configure your target interview bar.
            </p>
          </div>
          <Badge variant="lavender" size="lg" className="self-start sm:self-auto">
            <Sparkles className="w-3.5 h-3.5 text-lavender-deep mr-1 inline" /> Interactive AI Avatar
          </Badge>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 rounded-xl text-xs text-amber-800 flex items-center gap-2 relative z-10">
            <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
          {/* Left Column: Cards 1 & 2 */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Resume Card */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-lavender-deep" />
                  <h2 className="font-bold text-sm text-textMain">1. Candidate Resume Snapshot</h2>
                </div>
                <label className="text-xs font-semibold text-lavender-deep hover:text-textMain transition-colors cursor-pointer">
                  {uploadingResume ? 'Parsing...' : 'Re-upload resume'}
                  <input
                    type="file"
                    accept=".pdf,.docx"
                    disabled={uploadingResume}
                    onChange={handleResumeUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {profile?.resumeData?.skills && profile.resumeData.skills.length > 0 ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-[11px] font-semibold text-textMuted mb-1.5 uppercase tracking-wider">
                      Target Domain & Focus:
                    </p>
                    <Badge variant="lavender" size="md">
                      {profile.resumeData.domain || 'Full Stack Software Engineering'}
                    </Badge>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-textMuted mb-1.5 uppercase tracking-wider">
                      Detected Skills (anchoring questions):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.resumeData.skills.slice(0, 10).map((s, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-medium bg-lavender-soft text-lavender-deep px-2.5 py-1 rounded-md border border-lavender/35"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {profile.resumeData.projects && profile.resumeData.projects.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold text-textMuted mb-1 uppercase tracking-wider">
                        Extracted Projects to be Questioned:
                      </p>
                      <div className="space-y-1.5">
                        {profile.resumeData.projects.slice(0, 2).map((p, i) => (
                          <div key={i} className="text-xs bg-sectionBg p-3 rounded-xl border border-cardBorder">
                            <span className="font-bold text-white">{p.name}: </span>
                            <span className="text-textMuted">{p.summary}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-textMuted space-y-2">
                  <p>No resume uploaded yet. Default standard engineering questions will be used.</p>
                  <label className="inline-block cursor-pointer">
                    <span className="px-3.5 py-1.5 rounded-xl bg-brand text-[#0E0F12] text-xs font-bold shadow-[0_0_15px_rgba(232,255,71,0.35)]">
                      Upload PDF Resume
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.docx"
                      onChange={handleResumeUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </Card>

            {/* 2. Choose Domain & Company Card */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-cardBorder pb-3">
                <Sparkles className="w-5 h-5 text-lavender-deep" />
                <h2 className="font-bold text-sm text-textMain">2. Interview Domain & Style</h2>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-textMain mb-1.5">Domain Track</label>
                  <select
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                  >
                    <option value="Web Development">Web Development (Full Stack)</option>
                    <option value="Data Science & ML">Data Science & Machine Learning</option>
                    <option value="Cloud & DevOps">Cloud Infrastructure & DevOps</option>
                    <option value="HR & Culture Fit">Behavioral & HR Round</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-textMain mb-1.5">Company Tone & Rubric</label>
                  <select
                    value={companyStyle}
                    onChange={(e) => setCompanyStyle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                  >
                    <option value="Google Style (Systems & Scalability)">Google Style (Systems, Complexity & Scalability)</option>
                    <option value="Amazon Style (Leadership Principles & Metrics)">Amazon Style (Customer Obsession & STAR Metrics)</option>
                    <option value="Stripe Style (API Design & Reliability)">Stripe Style (Clean API Architecture & Edge Cases)</option>
                    <option value="High-Growth Startup (Speed & Pragmatism)">High-Growth Startup (Execution Speed & Pragmatism)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-textMain mb-1.5">Difficulty Bar</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                    >
                      <option value="easy">Easy (Intern / Junior)</option>
                      <option value="medium">Medium (L4 Software Engineer)</option>
                      <option value="hard">Hard (Senior L5 / Principal)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-textMain mb-1.5">Questions Count</label>
                    <select
                      value={questionCount}
                      onChange={(e) => setQuestionCount(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                    >
                      <option value="3">3 Questions (~10 mins)</option>
                      <option value="4">4 Questions (~15 mins)</option>
                      <option value="5">5 Questions (~20 mins)</option>
                    </select>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Card 3 Camera/Mic Check & Start Button */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-cardBorder pb-3">
                <Camera className="w-5 h-5 text-lavender-deep" />
                <h2 className="font-bold text-sm text-textMain">3. Camera & Microphone Check</h2>
              </div>

              {/* Live Webcam Preview */}
              <div className="relative rounded-2xl overflow-hidden bg-sectionBg aspect-video flex items-center justify-center border border-cardBorder shadow-inner">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />
                {!cameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-xs bg-sectionBg/90 p-4 text-center">
                    <Camera className="w-8 h-8 text-textMuted mb-2" />
                    <span>Camera disabled or unavailable</span>
                    <button
                      type="button"
                      onClick={initHardwareCheck}
                      className="mt-2 px-3 py-1 rounded-lg bg-[#E8FF47] text-[#111215] font-semibold text-[11px] hover:bg-[#D9F938] transition-colors"
                    >
                      Retry Camera &amp; Mic
                    </button>
                  </div>
                )}
                <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1.5 border border-white/10">
                  <span className={`w-2 h-2 rounded-full ${cameraActive ? 'bg-emerald-400 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-red-400'}`} />
                  {cameraActive ? 'Live Camera Feed' : 'Camera Off'}
                </div>
              </div>

              {/* Live Microphone Audio Meter Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-textMain flex items-center gap-1.5">
                    <Mic className="w-4 h-4 text-lavender-deep" /> Live Mic Level:
                  </span>
                  <span className="font-bold text-lavender-deep">{micVolume}%</span>
                </div>
                <div className="w-full bg-sectionBg h-2 rounded-full overflow-hidden border border-cardBorder/50">
                  <div
                    className="bg-gradient-to-r from-brand to-lavender h-full transition-all duration-75 shadow-[0_0_8px_rgba(232,255,71,0.5)]"
                    style={{ width: `${micVolume}%` }}
                  />
                </div>
              </div>

              {/* Privacy Notice */}
              <div className="p-3.5 bg-sectionBg border border-cardBorder rounded-xl text-xs text-textMuted space-y-1">
                <p className="font-semibold text-white flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-lavender-deep" /> Strict Privacy Guarantee:
                </p>
                <p className="text-[11px] leading-relaxed">
                  Video stays strictly in your browser. Audio is processed for pacing and transcription only. Nothing is shared with companies unless you choose to share your report.
                </p>
              </div>

              {/* Explicit Recording Consent Checkbox */}
              <div className="flex items-start gap-2 pt-2">
                <input
                  type="checkbox"
                  id="consentCheck"
                  checked={recordingConsent}
                  onChange={(e) => setRecordingConsent(e.target.checked)}
                  className="w-4 h-4 text-brand bg-sectionBg border-cardBorder rounded mt-0.5 focus:ring-brand"
                />
                <label htmlFor="consentCheck" className="text-xs text-textMain leading-relaxed cursor-pointer select-none">
                  I give consent for browser speech capture and facial alignment delivery metrics for this mock session.
                </label>
              </div>

              {/* Start Interview Button */}
              <Button
                variant="primary"
                size="lg"
                icon={Play}
                loading={starting}
                disabled={!recordingConsent}
                onClick={handleStartInterview}
                className="w-full mt-2"
              >
                Start AI Video Interview
              </Button>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentVideoSetupPage;
