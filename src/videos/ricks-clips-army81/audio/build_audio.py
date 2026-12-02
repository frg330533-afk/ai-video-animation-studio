#!/usr/bin/env python3
"""
100% Code-Driven Audio Engine for Rick's Clips 2D Style Short:
"Đội Quân 80 Người Trở Về 81" (Liechtenstein, 1866)

Generates:
  1. Vietnamese narration via edge-tts (vi-VN-NamMinhNeural) with millisecond WordBoundary timings
  2. Frame-by-frame voice amplitude envelope (30 fps) for live character lip-sync
  3. Original multi-section procedural music score (pizzicato strings, bassoon, snare march, alpine chords)
  4. Precision procedural cartoon Foley & SFX synced directly to spoken words and scene beats
  5. Mastered stereo mix (48 kHz WAV) with smooth sidechain music ducking
  6. timeline.json consumed directly by the Remotion 2D animation code
"""

import asyncio
import json
import math
import os
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts
import numpy as np
from scipy.signal import butter, filtfilt, lfilter

SR = 48000
FPS = 30
VOICE = "vi-VN-NamMinhNeural"

ROOT = Path(__file__).resolve().parents[4]
VIDEO_DIR = ROOT / "src" / "videos" / "ricks-clips-army81"
DATA_DIR = VIDEO_DIR / "data"
PUBLIC_DIR = ROOT / "public" / "ricks-clips-army81"

# Script broken into tight comedic beats with explicit post-beat pauses (seconds)
# for punchy Rick's Clips comic timing!
SEGMENTS = [
    {
        "id": "hook_a",
        "scene": "hook",
        "text": "Năm 1866, một đội quân 80 người ra trận,",
        "rate": "+12%",
        "pitch": "+2Hz",
        "pause_after": 0.22,
    },
    {
        "id": "hook_b",
        "scene": "hook",
        "text": "nhưng lúc về lại thành 81 người.",
        "rate": "+10%",
        "pitch": "+3Hz",
        "pause_after": 0.35,
    },
    {
        "id": "setting_a",
        "scene": "setting",
        "text": "Chuyện có thật ở quốc gia tí hon Liechtenstein.",
        "rate": "+12%",
        "pitch": "+1Hz",
        "pause_after": 0.22,
    },
    {
        "id": "setting_b",
        "scene": "setting",
        "text": "Cả nước gom hết đúng 80 anh lính, hành quân lên đèo núi canh giặc.",
        "rate": "+13%",
        "pitch": "+1Hz",
        "pause_after": 0.30,
    },
    {
        "id": "dread_a",
        "scene": "dread",
        "text": "Ai cũng tưởng họ sẽ đụng độ đại bác, phục kích, một đi không trở lại.",
        "rate": "+11%",
        "pitch": "-1Hz",
        "pause_after": 0.36,
    },
    {
        "id": "twist_intro",
        "scene": "blueshift",
        "text": "Nhưng sự thật là...",
        "rate": "+2%",
        "pitch": "-2Hz",
        "pause_after": 0.32,
    },
    {
        "id": "blueshift_body",
        "scene": "blueshift",
        "text": "suốt sáu tuần liền, chẳng có lấy một tên địch nào xuất hiện.",
        "rate": "+11%",
        "pitch": "+0Hz",
        "pause_after": 0.24,
    },
    {
        "id": "picnic_a",
        "scene": "picnic",
        "text": "Thay vì bắn nhau, cả đội ngồi ngắm núi, uống rượu vang và đánh bài.",
        "rate": "+11%",
        "pitch": "+2Hz",
        "pause_after": 0.34,
    },
    {
        "id": "homecoming_a",
        "scene": "counting",
        "text": "Hòa bình lập lại, cả đội diễu hành về lâu đài.",
        "rate": "+12%",
        "pitch": "+2Hz",
        "pause_after": 0.24,
    },
    {
        "id": "counting_a",
        "scene": "counting",
        "text": "Nhưng khi chỉ huy điểm danh: bảy chín, tám mươi...",
        "rate": "+8%",
        "pitch": "+1Hz",
        "pause_after": 0.26,
    },
    {
        "id": "counting_b",
        "scene": "counting",
        "text": "tám mốt?!",
        "rate": "+0%",
        "pitch": "+6Hz",
        "pause_after": 0.45,
    },
    {
        "id": "reveal_a",
        "scene": "reveal",
        "text": "Hóa ra, một sĩ quan Áo thấy cả nhóm vui quá nên đi ké về luôn!",
        "rate": "+11%",
        "pitch": "+2Hz",
        "pause_after": 0.34,
    },
    {
        "id": "finale_a",
        "scene": "finale",
        "text": "Hai năm sau, Liechtenstein giải tán quân đội vĩnh viễn.",
        "rate": "+11%",
        "pitch": "+1Hz",
        "pause_after": 0.24,
    },
    {
        "id": "finale_b",
        "scene": "finale",
        "text": "Đúng là thắng mà chẳng cần bắn một phát nào!",
        "rate": "+10%",
        "pitch": "+3Hz",
        "pause_after": 0.70,
    },
]


def read_wav_mono(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        n_channels = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        frames = wf.readframes(wf.getnframes())
    if sampwidth != 2:
        raise ValueError(f"Expected 16-bit WAV, got {sampwidth*8}-bit")
    data = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    if n_channels > 1:
        data = data.reshape(-1, n_channels).mean(axis=1)
    return data


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray, sr: int = SR):
    stereo = np.stack([left, right], axis=1)
    stereo = np.clip(stereo, -0.98, 0.98)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def write_wav_mono(path: Path, sig: np.ndarray, sr: int = SR):
    sig = np.clip(sig, -0.98, 0.98)
    pcm = (sig * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


async def synth_segment(seg: dict, tmp_dir: Path):
    mp3_path = tmp_dir / f"{seg['id']}.mp3"
    wav_path = tmp_dir / f"{seg['id']}.wav"

    comm = edge_tts.Communicate(
        seg["text"],
        VOICE,
        rate=seg["rate"],
        pitch=seg["pitch"],
        boundary="WordBoundary",
    )
    words = []
    audio_bytes = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            audio_bytes.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            words.append(
                {
                    "text": chunk["text"],
                    "start": chunk["offset"] / 1e7,
                    "duration": chunk["duration"] / 1e7,
                }
            )
    mp3_path.write_bytes(audio_bytes)

    # Convert to 48kHz mono WAV and trim leading/trailing dead silence cleanly
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(mp3_path),
            "-ar",
            str(SR),
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(wav_path),
        ],
        check=True,
    )
    samples = read_wav_mono(wav_path)

    # Trim trailing near-silence beyond last word + 120ms so pacing stays snappy
    if words:
        last_word_end = max(w["start"] + w["duration"] for w in words)
        keep_sec = min(len(samples) / SR, last_word_end + 0.14)
        samples = samples[: int(keep_sec * SR)]
        # Tiny 12ms fade-out to avoid clicks
        fade_n = min(int(0.012 * SR), len(samples))
        samples[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)

    return samples, words


# ---------------------------------------------------------------------------
# Procedural DSP & Cartoon SFX Generators (100% Python + NumPy/SciPy)
# ---------------------------------------------------------------------------


def lp_filter(x: np.ndarray, cutoff: float, order: int = 3) -> np.ndarray:
    b, a = butter(order, min(cutoff / (SR / 2), 0.95), btype="low")
    return filtfilt(b, a, x).astype(np.float32)


def hp_filter(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    b, a = butter(order, max(cutoff / (SR / 2), 0.001), btype="high")
    return filtfilt(b, a, x).astype(np.float32)


def bp_filter(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    b, a = butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.95)], btype="band")
    return filtfilt(b, a, x).astype(np.float32)


def sfx_whoosh(duration: float = 0.28, f0: float = 280.0, f1: float = 1600.0, amp: float = 0.35) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    rng = np.random.default_rng(42)
    noise = rng.standard_normal(n).astype(np.float32)
    # Time-varying resonance approximated by blending two filtered bands
    low = bp_filter(noise, f0, f0 * 2.2)
    high = bp_filter(noise, f1 * 0.7, f1 * 1.6)
    blend = np.sin(np.pi * t / duration)
    sig = low * (1.0 - t / duration) + high * (t / duration)
    env = np.sin(np.pi * t / duration) ** 1.6
    # Subtle tonal sweep
    freq = f0 + (f1 - f0) * (t / duration) ** 1.4
    phase = 2 * np.pi * np.cumsum(freq) / SR
    tone = 0.12 * np.sin(phase) * env
    return (sig * env * amp * 2.2 + tone * amp).astype(np.float32)


def sfx_pop(f_start: float = 340.0, f_end: float = 820.0, duration: float = 0.11, amp: float = 0.45) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    freq = f_start + (f_end - f_start) * (1 - np.exp(-t * 32))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 34) * np.minimum(1.0, t / 0.004)
    return (np.sin(phase) * env * amp).astype(np.float32)


def sfx_vine_boom(duration: float = 1.15, amp: float = 0.65) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    freq = 128.0 * np.exp(-t * 4.5) + 38.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) + 0.35 * np.sin(2 * phase)
    sub = np.tanh(sub * 1.8)
    env = np.exp(-t * 2.8) * np.minimum(1.0, t / 0.008)
    rng = np.random.default_rng(7)
    punch = lp_filter(rng.standard_normal(n).astype(np.float32), 260) * np.exp(-t * 28) * 0.6
    return ((sub * env + punch) * amp).astype(np.float32)


def sfx_record_scratch(duration: float = 0.34, amp: float = 0.38) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    # Rapid downward-upward chirp + vinyl grit
    freq = 1350.0 * np.exp(-t * 8.5) + 210.0 * np.sin(2 * np.pi * 14 * t) + 180.0
    phase = 2 * np.pi * np.cumsum(np.maximum(freq, 60.0)) / SR
    saw = 2.0 * ((phase / (2 * np.pi)) % 1.0) - 1.0
    sig = bp_filter(saw.astype(np.float32), 450, 3600)
    env = np.sin(np.pi * t / duration) ** 0.7 * np.exp(-t * 2.2)
    return (sig * env * amp).astype(np.float32)


def sfx_footstep(seed: int = 1, amp: float = 0.16) -> np.ndarray:
    dur = 0.09
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    thud = np.sin(2 * np.pi * (95 * np.exp(-t * 24) + 48) * t) * np.exp(-t * 32)
    gravel = bp_filter(rng.standard_normal(n).astype(np.float32), 700, 2800) * np.exp(-t * 48) * 0.45
    return ((thud + gravel) * amp).astype(np.float32)


def sfx_cannon(duration: float = 0.95, amp: float = 0.48) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    rng = np.random.default_rng(99)
    noise = rng.standard_normal(n).astype(np.float32)
    rumble = lp_filter(noise, 180) * np.exp(-t * 3.8)
    crack = bp_filter(noise, 300, 1400) * np.exp(-t * 18) * 0.7
    boom = np.sin(2 * np.pi * (82 * np.exp(-t * 7) + 34) * t) * np.exp(-t * 4.5)
    return ((rumble * 1.3 + crack + boom) * amp).astype(np.float32)


def sfx_glass_clink(duration: float = 0.55, amp: float = 0.34) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    partials = [(2480.0, 1.0, 10.0), (4120.0, 0.65, 14.0), (6390.0, 0.35, 20.0), (8820.0, 0.18, 28.0)]
    sig = np.zeros(n, dtype=np.float32)
    for f, g, d in partials:
        sig += g * np.sin(2 * np.pi * f * t) * np.exp(-t * d)
    sig *= np.minimum(1.0, t / 0.002)
    return (sig * amp).astype(np.float32)


def sfx_stamp_slam(duration: float = 0.38, amp: float = 0.62) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    rng = np.random.default_rng(123)
    body = np.sin(2 * np.pi * (155 * np.exp(-t * 20) + 46) * t) * np.exp(-t * 14)
    slap = bp_filter(rng.standard_normal(n).astype(np.float32), 450, 2600) * np.exp(-t * 36) * 0.85
    return (np.tanh((body * 1.4 + slap) * 1.3) * amp).astype(np.float32)


def sfx_chime(notes=(523.25, 659.25, 783.99, 1046.5), amp: float = 0.28) -> np.ndarray:
    dur = 0.85
    n = int(dur * SR)
    out = np.zeros(n, dtype=np.float32)
    for idx, f in enumerate(notes):
        start = int(idx * 0.075 * SR)
        seg_n = n - start
        t = np.linspace(0, seg_n / SR, seg_n, endpoint=False)
        tone = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 7.5)
        out[start:] += tone * amp
    return out


# ---------------------------------------------------------------------------
# Procedural Music Score: Rick's Clips Style Playful Pizzicato & Snare March
# ---------------------------------------------------------------------------


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def synth_pizzicato(freq: float, dur: float = 0.36, amp: float = 0.25) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    # Warm plucked violin/cello harmonic recipe
    sig = (
        1.0 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 8.5)
        + 0.45 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 13.0)
        + 0.20 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 19.0)
        + 0.08 * np.sin(2 * np.pi * freq * 4 * t) * np.exp(-t * 25.0)
    )
    attack = np.minimum(1.0, t / 0.004)
    return (sig * attack * amp).astype(np.float32)


def synth_bassoon(freq: float, dur: float = 0.45, amp: float = 0.18) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (
        0.9 * np.sin(2 * np.pi * freq * t)
        + 0.65 * np.sin(2 * np.pi * freq * 2 * t)
        + 0.32 * np.sin(2 * np.pi * freq * 3 * t)
        + 0.12 * np.sin(2 * np.pi * freq * 4 * t)
    )
    env = np.minimum(1.0, t / 0.015) * np.exp(-t * 4.2)
    return (sig * env * amp).astype(np.float32)


def synth_snare_tap(seed: int = 10, amp: float = 0.12) -> np.ndarray:
    dur = 0.12
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    wires = bp_filter(rng.standard_normal(n).astype(np.float32), 1600, 6500) * np.exp(-t * 34)
    shell = np.sin(2 * np.pi * 195 * t) * np.exp(-t * 38) * 0.45
    return ((wires + shell) * amp).astype(np.float32)


def synth_flute_note(freq: float, dur: float = 0.5, amp: float = 0.14) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    vib = 1.0 + 0.005 * np.sin(2 * np.pi * 5.2 * t)
    phase = 2 * np.pi * np.cumsum(freq * vib) / SR
    sig = np.sin(phase) + 0.18 * np.sin(2 * phase)
    env = np.minimum(1.0, t / 0.04) * np.minimum(1.0, (dur - t) / 0.08)
    return (sig * np.maximum(env, 0.0) * amp).astype(np.float32)


def add_at(buf: np.ndarray, sig: np.ndarray, t_sec: float, gain: float = 1.0):
    start = int(t_sec * SR)
    if start >= len(buf) or start < 0:
        return
    end = min(len(buf), start + len(sig))
    buf[start:end] += sig[: end - start] * gain


def compose_score(total_sec: float, scene_bounds: dict) -> tuple[np.ndarray, np.ndarray]:
    """Compose a playful quirky orchestral march/pizzicato score matching every story shift."""
    n = int(total_sec * SR)
    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    bpm = 116.0
    beat = 60.0 / bpm  # ~0.517s

    # Quirky C-major / A-minor comedic march motifs (MIDI notes)
    march_bass = [48, 55, 50, 55, 48, 55, 52, 55]  # C3 G3 D3 G3 ...
    march_melody = [72, 76, 79, 76, 74, 77, 79, 74, 72, 76, 81, 79, 77, 74, 72, 67]
    dread_bass = [45, 46, 45, 44]  # Tense A2-Bb2-A2-Ab2
    picnic_chords = [
        (60, 64, 67),  # C
        (65, 69, 72),  # F
        (67, 71, 74),  # G
        (60, 64, 67),  # C
    ]
    picnic_melody = [76, 79, 81, 79, 77, 74, 76, 72]

    t = 0.0
    step = 0

    blue_start = scene_bounds["blueshift"][0]
    picnic_start = scene_bounds["picnic"][0]
    dread_start = scene_bounds["dread"][0]
    counting_start = scene_bounds["counting"][0]
    twist_hit = scene_bounds["counting_boom"]
    reveal_start = scene_bounds["reveal"][0]

    while t < total_sec - 0.1:
        # Silence gap right at "Nhưng sự thật là..." and "TÁM MỐT?!" for maximum comedic punch!
        if (blue_start - 0.15 <= t <= blue_start + 1.15) or (twist_hit - 0.10 <= t <= twist_hit + 0.95):
            t += beat / 2
            step += 1
            continue

        if t < dread_start:
            # Playful bouncy pizzicato march (Hook + Setting)
            if step % 2 == 0:
                b_note = march_bass[(step // 2) % len(march_bass)]
                bs = synth_bassoon(midi_to_hz(b_note), 0.34, 0.22)
                add_at(left, bs, t, 0.95)
                add_at(right, bs, t, 0.95)
            m_note = march_melody[step % len(march_melody)]
            pz = synth_pizzicato(midi_to_hz(m_note), 0.26, 0.18 if step % 2 == 0 else 0.13)
            pan = 0.35 if (step % 2 == 0) else 0.65
            add_at(left, pz, t, 1.0 - pan * 0.4)
            add_at(right, pz, t, 0.6 + pan * 0.4)
            # Crisp snare march on offbeats in Setting scene
            if t >= scene_bounds["setting"][0] and step % 2 == 1:
                sn = synth_snare_tap(step, 0.11)
                add_at(left, sn, t, 0.9)
                add_at(right, sn, t, 0.9)

        elif t < blue_start:
            # Tense comedic suspense (Dread scene)
            if step % 2 == 0:
                b_note = dread_bass[(step // 2) % len(dread_bass)]
                bs = synth_bassoon(midi_to_hz(b_note), 0.44, 0.26)
                add_at(left, bs, t, 1.0)
                add_at(right, bs, t, 1.0)
            # Nervous high pizzicato pulse
            pz = synth_pizzicato(midi_to_hz(69 + (step % 2)), 0.18, 0.12)
            add_at(left, pz, t, 0.8)
            add_at(right, pz, t, 1.0)

        elif t < picnic_start:
            # Sparse curious deadpan bass plucks during "suốt sáu tuần liền..."
            if step % 2 == 0:
                b_note = 48 if (step // 2) % 2 == 0 else 55
                pz = synth_pizzicato(midi_to_hz(b_note + 12), 0.30, 0.15)
                add_at(left, pz, t, 0.9)
                add_at(right, pz, t, 0.9)

        elif t < counting_start:
            # Breezy cheerful Alpine waltz/picnic mood!
            if step % 2 == 0:
                chord = picnic_chords[(step // 4) % len(picnic_chords)]
                for idx, cn in enumerate(chord):
                    p = synth_pizzicato(midi_to_hz(cn), 0.38, 0.11)
                    add_at(left, p, t + idx * 0.015, 0.85)
                    add_at(right, p, t + idx * 0.015, 1.0)
                fl = synth_flute_note(midi_to_hz(picnic_melody[(step // 2) % len(picnic_melody)]), 0.42, 0.12)
                add_at(left, fl, t, 1.0)
                add_at(right, fl, t, 0.8)

        elif t < reveal_start:
            # Snappy homecoming march building up to 79... 80...
            if step % 2 == 0:
                b_note = march_bass[(step // 2) % len(march_bass)]
                bs = synth_bassoon(midi_to_hz(b_note), 0.30, 0.21)
                add_at(left, bs, t, 0.95)
                add_at(right, bs, t, 0.95)
            sn = synth_snare_tap(step + 200, 0.10 if step % 2 == 0 else 0.06)
            add_at(left, sn, t, 0.9)
            add_at(right, sn, t, 0.9)

        else:
            # Comedic cheerful reveal + finale bounce!
            if step % 2 == 0:
                b_note = march_bass[(step // 2) % len(march_bass)]
                bs = synth_bassoon(midi_to_hz(b_note), 0.34, 0.22)
                add_at(left, bs, t, 0.95)
                add_at(right, bs, t, 0.95)
            m_note = march_melody[(step + 4) % len(march_melody)]
            pz = synth_pizzicato(midi_to_hz(m_note), 0.26, 0.17)
            add_at(left, pz, t, 0.85)
            add_at(right, pz, t, 1.0)

        t += beat / 2
        step += 1

    # Gentle fade-in (0.2s) and fade-out (0.6s)
    fi = int(0.2 * SR)
    fo = int(0.6 * SR)
    left[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    right[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    left[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    right[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)

    return left, right


async def main():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

    # Copy bundled Be Vietnam Pro fonts to public folder for Remotion staticFile()
    assets_dir = VIDEO_DIR / "assets"
    for ttf in assets_dir.glob("*.ttf"):
        (PUBLIC_DIR / ttf.name).write_bytes(ttf.read_bytes())

    voice_chunks = []
    all_words = []
    segments_meta = []
    cursor = 0.25  # 250ms clean head-in before first word
    voice_chunks.append(np.zeros(int(cursor * SR), dtype=np.float32))

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for seg in SEGMENTS:
            samples, words = await synth_segment(seg, tmp_dir)
            seg_start = cursor
            seg_dur = len(samples) / SR
            for w in words:
                all_words.append(
                    {
                        "text": w["text"],
                        "start": round(seg_start + w["start"], 4),
                        "end": round(seg_start + w["start"] + max(w["duration"], 0.08), 4),
                        "segmentId": seg["id"],
                        "scene": seg["scene"],
                    }
                )
            segments_meta.append(
                {
                    "id": seg["id"],
                    "scene": seg["scene"],
                    "text": seg["text"],
                    "start": round(seg_start, 4),
                    "end": round(seg_start + seg_dur, 4),
                    "pauseAfter": seg["pause_after"],
                }
            )
            voice_chunks.append(samples)
            pause_samples = np.zeros(int(seg["pause_after"] * SR), dtype=np.float32)
            voice_chunks.append(pause_samples)
            cursor += seg_dur + seg["pause_after"]

    voice = np.concatenate(voice_chunks)
    total_sec = len(voice) / SR
    total_frames = int(math.ceil(total_sec * FPS))

    # Normalize voice cleanly (broadcast presence, crisp high-pass @ 85Hz)
    voice = hp_filter(voice, 85.0)
    voice_peak = np.max(np.abs(voice)) + 1e-6
    voice = voice / voice_peak * 0.84

    # Compute exact scene boundaries from segments
    scene_order = ["hook", "setting", "dread", "blueshift", "picnic", "counting", "reveal", "finale"]
    scene_bounds = {}
    for idx, sc in enumerate(scene_order):
        segs = [s for s in segments_meta if s["scene"] == sc]
        s0 = 0.0 if idx == 0 else segs[0]["start"] - 0.12
        s1 = total_sec if idx == len(scene_order) - 1 else None
        scene_bounds[sc] = [round(max(0.0, s0), 4), s1]
    for idx in range(len(scene_order) - 1):
        sc = scene_order[idx]
        nxt = scene_order[idx + 1]
        scene_bounds[sc][1] = scene_bounds[nxt][0]

    # Locate exact keyword timestamps for razor-sharp SFX & visual gags
    def find_word_time(substr: str, segment_id: str | None = None, fallback: float = 0.0) -> float:
        for w in all_words:
            if segment_id and w["segmentId"] != segment_id:
                continue
            if substr.lower() in w["text"].lower():
                return w["start"]
        return fallback

    t_80_hook = find_word_time("80", "hook_a", 1.8)
    t_81_hook = find_word_time("81", "hook_b", 4.1)
    t_79 = find_word_time("bảy", "counting_a", scene_bounds["counting"][0] + 3.0)
    t_80_cnt = find_word_time("tám", "counting_a", t_79 + 0.6)
    t_81_boom = find_word_time("tám", "counting_b", scene_bounds["counting"][0] + 4.4)
    t_wine = find_word_time("rượu", "picnic_a", scene_bounds["picnic"][0] + 2.2)
    t_cannon = find_word_time("đại", "dread_a", scene_bounds["dread"][0] + 1.4)
    t_stamp = find_word_time("giải", "finale_a", scene_bounds["finale"][0] + 1.4)
    t_austrian = find_word_time("Áo", "reveal_a", scene_bounds["reveal"][0] + 1.0)
    scene_bounds["counting_boom"] = t_81_boom

    # Build SFX stereo track synced directly to spoken cues!
    sfx_l = np.zeros(len(voice), dtype=np.float32)
    sfx_r = np.zeros(len(voice), dtype=np.float32)

    def place_sfx(sig: np.ndarray, t_sec: float, gain: float = 1.0, pan: float = 0.5):
        lg = gain * math.sqrt(1.0 - pan) * 1.35
        rg = gain * math.sqrt(pan) * 1.35
        add_at(sfx_l, sig, t_sec, lg)
        add_at(sfx_r, sig, t_sec, rg)

    # Scene transition whooshes
    for sc in ["setting", "dread", "picnic", "counting", "reveal", "finale"]:
        place_sfx(sfx_whoosh(0.26, 300, 1500, 0.28), scene_bounds[sc][0] - 0.08, 0.85, 0.5)

    # Hook counter pops
    place_sfx(sfx_pop(360, 760, 0.11, 0.42), t_80_hook, 0.9, 0.48)
    place_sfx(sfx_pop(480, 1180, 0.14, 0.50), t_81_hook, 1.0, 0.52)
    place_sfx(sfx_record_scratch(0.24, 0.25), t_81_hook - 0.04, 0.75, 0.5)

    # Marching footsteps during Setting and Homecoming
    ft_t = scene_bounds["setting"][0] + 0.35
    step_i = 0
    while ft_t < scene_bounds["dread"][0] - 0.25:
        place_sfx(sfx_footstep(step_i, 0.18), ft_t, 0.85, 0.45 if step_i % 2 == 0 else 0.55)
        ft_t += 0.38
        step_i += 1

    # Cannon rumble on "đại bác"
    place_sfx(sfx_cannon(0.9, 0.42), t_cannon, 0.9, 0.45)

    # Record scratch on "Nhưng sự thật là..."
    place_sfx(sfx_record_scratch(0.32, 0.32), scene_bounds["blueshift"][0], 0.95, 0.5)

    # Wine glass clink on "rượu vang"
    place_sfx(sfx_glass_clink(0.55, 0.34), t_wine, 0.95, 0.58)
    place_sfx(sfx_glass_clink(0.45, 0.25), t_wine + 0.55, 0.8, 0.42)

    # Counting pops + dramatic Vine boom on "tám mốt?!"
    place_sfx(sfx_pop(380, 680, 0.10, 0.40), t_79, 0.9, 0.46)
    place_sfx(sfx_pop(440, 820, 0.10, 0.44), t_80_cnt, 0.95, 0.54)
    place_sfx(sfx_vine_boom(1.1, 0.58), t_81_boom, 0.95, 0.5)
    place_sfx(sfx_record_scratch(0.28, 0.28), t_81_boom + 0.02, 0.75, 0.5)

    # Cheerful pop on the Austrian guy reveal
    place_sfx(sfx_pop(420, 960, 0.14, 0.40), t_austrian, 0.9, 0.55)

    # Heavy rubber stamp slam on "giải tán" + victory chime at the end
    place_sfx(sfx_stamp_slam(0.38, 0.58), t_stamp, 0.95, 0.5)
    place_sfx(sfx_chime(amp=0.22), total_sec - 1.05, 0.9, 0.5)

    # Compose background score
    music_l, music_r = compose_score(total_sec, scene_bounds)

    # Smooth sidechain ducking envelope derived from voice RMS
    win = int(0.08 * SR)
    voice_env = np.sqrt(np.convolve(voice**2, np.ones(win) / win, mode="same"))
    # Normalize speech detector: when voice active, duck music to 0.26; in pauses rise to 0.58
    speech_active = np.clip(voice_env / 0.045, 0.0, 1.0)
    # Smooth attack/release via low-pass filter at 4 Hz
    speech_smooth = lp_filter(speech_active.astype(np.float32), 4.0, order=2)
    speech_smooth = np.clip(speech_smooth, 0.0, 1.0)
    music_gain = 0.50 - 0.27 * speech_smooth  # clear background bed, never fights voice!

    mix_l = voice + music_l * music_gain + sfx_l * 0.72
    mix_r = voice + music_r * music_gain + sfx_r * 0.72

    # Soft limiter for clean loudness
    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6)
    if peak > 0.94:
        mix_l = np.tanh(mix_l / peak * 1.08) * 0.92
        mix_r = np.tanh(mix_r / peak * 1.08) * 0.92

    write_wav_mono(PUBLIC_DIR / "voice.wav", voice)
    write_wav_stereo(PUBLIC_DIR / "final_mix.wav", mix_l, mix_r)

    # Compute per-frame (30fps) voice mouth-open energy (0..1) for live lip-sync!
    samples_per_frame = SR / FPS
    mouth_energy = []
    for f in range(total_frames):
        i0 = int(f * samples_per_frame)
        i1 = min(len(voice), int((f + 1) * samples_per_frame))
        if i1 <= i0:
            mouth_energy.append(0.0)
        else:
            rms = float(np.sqrt(np.mean(voice[i0:i1] ** 2)))
            mouth_energy.append(round(min(1.0, rms / 0.14), 3))

    # Build clean 1–3 word subtitle chunks (Rick's Clips punchy Shorts style)
    captions = []
    i = 0
    while i < len(all_words):
        seg_id = all_words[i]["segmentId"]
        chunk = [all_words[i]]
        i += 1
        # Group up to 3 short words from the same segment, or keep dramatic numbers solo!
        is_solo_punch = any(k in chunk[0]["text"].lower() for k in ["80", "81", "1866", "liechtenstein", "mốt"])
        while (
            not is_solo_punch
            and i < len(all_words)
            and all_words[i]["segmentId"] == seg_id
            and len(chunk) < 3
            and sum(len(w["text"]) for w in chunk) + len(all_words[i]["text"]) <= 15
            and all_words[i]["start"] - chunk[-1]["end"] < 0.22
        ):
            if any(k in all_words[i]["text"].lower() for k in ["80", "81", "1866", "mốt"]):
                break
            chunk.append(all_words[i])
            i += 1
        captions.append(
            {
                "start": chunk[0]["start"],
                "end": chunk[-1]["end"],
                "scene": chunk[0]["scene"],
                "segmentId": seg_id,
                "words": [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in chunk],
            }
        )

    timeline = {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "durationSec": round(total_sec, 4),
        "totalFrames": total_frames,
        "scenes": {k: v for k, v in scene_bounds.items() if isinstance(v, list)},
        "cues": {
            "t80Hook": round(t_80_hook, 4),
            "t81Hook": round(t_81_hook, 4),
            "tCannon": round(t_cannon, 4),
            "tWine": round(t_wine, 4),
            "t79": round(t_79, 4),
            "t80Count": round(t_80_cnt, 4),
            "t81Boom": round(t_81_boom, 4),
            "tAustrian": round(t_austrian, 4),
            "tStamp": round(t_stamp, 4),
        },
        "segments": segments_meta,
        "words": all_words,
        "captions": captions,
        "mouthEnergy": mouth_energy,
    }

    (DATA_DIR / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"OK! Total duration: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps)")
    print("Scenes:", json.dumps(timeline["scenes"], indent=2))
    print("Cues:", json.dumps(timeline["cues"], indent=2))
    print(f"Words: {len(all_words)}, Captions: {len(captions)}")


if __name__ == "__main__":
    asyncio.run(main())
