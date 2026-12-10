"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import Button3D from "@/components/Button3D";

const MAX_SECONDS = 60;
const MAX_BYTES = 600 * 1024; // same limit as /api/voice
const BITRATE = 24000; // low bitrate: speech stays clear and a minute is only about 200 KB
const SILENT = 0.02; // peak level (0 to 1) below this means the microphone heard nothing

const pickMime = () =>
  ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => window.MediaRecorder?.isTypeSupported?.(t)) || "";

async function upload(blob) {
  const res = await fetch("/api/voice", { method: "POST", body: blob });
  if (!res.ok) throw new Error(res.status === 413 ? "too_large" : res.status === 415 ? "bad_type" : "upload_failed");
  return (await res.json()).url;
}

// Record a voice message (max 60 s) or pick an audio file. `value` is the uploaded URL, "" when there is none.
export default function VoiceRecorder({ value, onChange }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [level, setLevel] = useState(0); // live input level while recording
  const [quiet, setQuiet] = useState(false); // true when the mic has heard nothing for a few seconds
  const [mics, setMics] = useState([]);
  const [micId, setMicId] = useState("");
  const recRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const meterRef = useRef(null);
  const ctxRef = useRef(null);
  const peakRef = useRef(0); // loudest level heard during this recording
  const meterOkRef = useRef(false); // false when the level meter could not start (then a quiet recording is not blocked)

  function release() {
    clearInterval(timerRef.current);
    clearInterval(meterRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close?.().catch(() => {});
    ctxRef.current = null;
    setLevel(0);
  }

  // leaving the page while recording: stop quietly, nothing is uploaded
  useEffect(
    () => () => {
      const rec = recRef.current;
      if (rec && rec.state !== "inactive") {
        rec.onstop = null;
        rec.stop();
      }
      release();
    },
    [],
  );

  async function send(blob) {
    setBusy(true);
    try {
      if (blob.size > MAX_BYTES) throw new Error("too_large");
      onChange(await upload(blob));
    } catch (err) {
      setError(
        err?.message === "too_large"
          ? "That recording is too big (max about 600 KB, around 1 minute). Try a shorter one."
          : err?.message === "bad_type"
            ? "That audio format is not supported. Try a recording or an MP3, M4A, OGG or WEBM file."
            : "Could not save the voice message. Check your internet and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function start() {
    setError("");
    setQuiet(false);
    if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) {
      setError("Recording is not supported on this browser. You can upload an audio file instead.");
      return;
    }
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: micId ? { deviceId: { exact: micId } } : true });
    } catch {
      setError("Microphone is blocked or not found. Allow the microphone in your browser, or upload an audio file instead.");
      return;
    }
    streamRef.current = stream;

    // device names are only readable after the permission was granted
    navigator.mediaDevices
      .enumerateDevices()
      .then((all) => setMics(all.filter((d) => d.kind === "audioinput" && d.deviceId)))
      .catch(() => {});

    // live level meter: shows whether the microphone really hears something
    peakRef.current = 0;
    meterOkRef.current = false;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      ctxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      meterOkRef.current = true;
      const buf = new Uint8Array(analyser.fftSize);
      meterRef.current = setInterval(() => {
        analyser.getByteTimeDomainData(buf);
        let peak = 0;
        for (const v of buf) peak = Math.max(peak, Math.abs(v - 128) / 128);
        peakRef.current = Math.max(peakRef.current, peak);
        setLevel(peak);
      }, 80);
    } catch {}

    const mimeType = pickMime();
    const rec = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: BITRATE });
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
    rec.onstop = () => {
      const heard = peakRef.current;
      release();
      setRecording(false);
      if (meterOkRef.current && heard < SILENT) {
        setError("No sound was recorded, so nothing was saved. Check that the right microphone is selected and not muted, then try again.");
        return;
      }
      send(new Blob(chunks, { type: rec.mimeType || mimeType || "audio/webm" }));
    };
    recRef.current = rec;
    rec.start();
    setSeconds(0);
    setRecording(true);
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        const next = s + 1;
        if (next === 3 && peakRef.current < SILENT) setQuiet(true);
        if (next >= MAX_SECONDS && rec.state === "recording") rec.stop();
        return next;
      });
    }, 1000);
  }

  function stop() {
    if (recRef.current?.state === "recording") recRef.current.stop();
  }

  function pickFile(file) {
    setError("");
    if (!file) return;
    if (!file.type.startsWith("audio/")) return setError("Please choose an audio file.");
    if (file.size > MAX_BYTES) return setError("That file is too big (max 600 KB, around 1 minute of voice).");
    send(file);
  }

  const mmss = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="flex flex-col gap-3">
      {value ? (
        <>
          <audio controls src={value} className="w-full" />
          <Button3D variant="white" size="sm" onClick={() => onChange("")} className="self-start">
            Remove voice message
          </Button3D>
        </>
      ) : (
        <>
          {mics.length > 1 && !recording && (
            <label className="flex flex-col gap-1 text-sm text-rose-900/80">
              Microphone
              <select value={micId} onChange={(e) => setMicId(e.target.value)} className="field !py-2 text-sm">
                <option value="">Default</option>
                {mics.map((m, i) => (
                  <option key={m.deviceId} value={m.deviceId}>
                    {m.label || `Microphone ${i + 1}`}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="flex flex-wrap items-center gap-3">
            {recording ? (
              <>
                <Button3D onClick={stop}>
                  <span className="inline-flex items-center gap-2">
                    <Square size={16} fill="currentColor" aria-hidden="true" /> Stop ({mmss} / 1:00)
                  </span>
                </Button3D>
                <div
                  className="h-3 w-32 overflow-hidden rounded-full bg-rose-200"
                  role="meter"
                  aria-label="Microphone level"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(Math.min(1, level * 3) * 100)}
                >
                  <div className="h-full bg-rose-600 transition-[width] duration-75" style={{ width: `${Math.min(1, level * 3) * 100}%` }} />
                </div>
              </>
            ) : (
              <>
                <Button3D onClick={start} disabled={busy}>
                  {busy ? (
                    "Saving…"
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <Mic size={18} aria-hidden="true" /> Record (up to 1 min)
                    </span>
                  )}
                </Button3D>
                <label className={`btn3d btn3d-white cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
                  Upload audio
                  <input
                    type="file"
                    accept="audio/*"
                    disabled={busy}
                    onChange={(e) => {
                      pickFile(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                    className="sr-only"
                  />
                </label>
              </>
            )}
          </div>
          {recording && quiet && (
            <p role="alert" className="text-sm text-amber-800">
              The microphone is not hearing anything. Pick another microphone below after you stop, or check that it is not muted.
            </p>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
