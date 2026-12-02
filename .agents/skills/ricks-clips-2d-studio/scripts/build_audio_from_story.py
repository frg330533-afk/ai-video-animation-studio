#!/usr/bin/env python3
"""
Reusable 100% Code-Driven Audio Engine for ricks-clips-2d-studio.

Usage:
  python3 build_audio_from_story.py path/to/story.json

Reads a declarative story.json (voice, segments, scene moods, SFX cues, solo/alert words)
and produces:
  - public/<slug>/voice.wav        (high-passed clean narration)
  - public/<slug>/final_mix.wav    (48 kHz stereo master with sidechain-ducked score + SFX)
  - <story_dir>/data/timeline.json (scene ranges, exact word timings, captions, cues, 30fps mouthEnergy)
"""

import asyncio
import json
import math
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import edge_tts
import numpy as np
from scipy.signal import butter, filtfilt

SR = 48000
FPS = 30


def read_wav_mono(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        raw = wf.readframes(wf.getnframes())
    if sw != 2:
        raise ValueError(f"Expected 16-bit PCM WAV, got {sw * 8}-bit")
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    return data


def write_wav_mono(path: Path, sig: np.ndarray, sr: int = SR):
    pcm = (np.clip(sig, -0.98, 0.98) * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray, sr: int = SR):
    stereo = np.clip(np.stack([left, right], axis=1), -0.98, 0.98)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def lp_filter(x: np.ndarray, cutoff: float, order: int = 3) -> np.ndarray:
    b, a = butter(order, min(cutoff / (SR / 2), 0.95), btype="low")
    return filtfilt(b, a, x).astype(np.float32)


def hp_filter(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    b, a = butter(order, max(cutoff / (SR / 2), 0.001), btype="high")
    return filtfilt(b, a, x).astype(np.float32)


def bp_filter(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    b, a = butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.95)], btype="band")
    return filtfilt(b, a, x).astype(np.float32)


def add_at(buf: np.ndarray, sig: np.ndarray, t_sec: float, gain: float = 1.0):
    start = int(t_sec * SR)
    if start >= len(buf) or start < 0:
        return
    end = min(len(buf), start + len(sig))
    buf[start:end] += sig[: end - start] * gain


# ---------------------------------------------------------------------------
# Procedural Cartoon Foley SFX Library
# ---------------------------------------------------------------------------


def sfx_whoosh(duration: float = 0.28, f0: float = 280.0, f1: float = 1600.0, amp: float = 0.32) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    noise = np.random.default_rng(42).standard_normal(n).astype(np.float32)
    low = bp_filter(noise, f0, f0 * 2.2)
    high = bp_filter(noise, f1 * 0.7, f1 * 1.6)
    sig = low * (1.0 - t / duration) + high * (t / duration)
    env = np.sin(np.pi * t / duration) ** 1.6
    freq = f0 + (f1 - f0) * (t / duration) ** 1.4
    tone = 0.12 * np.sin(2 * np.pi * np.cumsum(freq) / SR) * env
    return (sig * env * amp * 2.2 + tone * amp).astype(np.float32)


def sfx_pop(f_start: float = 360.0, f_end: float = 840.0, duration: float = 0.11, amp: float = 0.44) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    freq = f_start + (f_end - f_start) * (1 - np.exp(-t * 32))
    env = np.exp(-t * 34) * np.minimum(1.0, t / 0.004)
    return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * env * amp).astype(np.float32)


def sfx_vine_boom(duration: float = 1.15, amp: float = 0.62) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    freq = 128.0 * np.exp(-t * 4.5) + 38.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.tanh((np.sin(phase) + 0.35 * np.sin(2 * phase)) * 1.8)
    env = np.exp(-t * 2.8) * np.minimum(1.0, t / 0.008)
    punch = lp_filter(np.random.default_rng(7).standard_normal(n).astype(np.float32), 260) * np.exp(-t * 28) * 0.6
    return ((sub * env + punch) * amp).astype(np.float32)


def sfx_record_scratch(duration: float = 0.32, amp: float = 0.34) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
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
    thud = np.sin(2 * np.pi * (95 * np.exp(-t * 24) + 48) * t) * np.exp(-t * 32)
    gravel = bp_filter(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 700, 2800) * np.exp(-t * 48) * 0.45
    return ((thud + gravel) * amp).astype(np.float32)


def sfx_cannon(duration: float = 0.92, amp: float = 0.44) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    noise = np.random.default_rng(99).standard_normal(n).astype(np.float32)
    rumble = lp_filter(noise, 180) * np.exp(-t * 3.8)
    crack = bp_filter(noise, 300, 1400) * np.exp(-t * 18) * 0.7
    boom = np.sin(2 * np.pi * (82 * np.exp(-t * 7) + 34) * t) * np.exp(-t * 4.5)
    return ((rumble * 1.3 + crack + boom) * amp).astype(np.float32)


def sfx_glass_clink(duration: float = 0.55, amp: float = 0.34) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    sig = np.zeros(n, dtype=np.float32)
    for f, g, d in [(2480.0, 1.0, 10.0), (4120.0, 0.65, 14.0), (6390.0, 0.35, 20.0), (8820.0, 0.18, 28.0)]:
        sig += g * np.sin(2 * np.pi * f * t) * np.exp(-t * d)
    return (sig * np.minimum(1.0, t / 0.002) * amp).astype(np.float32)


def sfx_stamp_slam(duration: float = 0.38, amp: float = 0.60) -> np.ndarray:
    n = int(duration * SR)
    t = np.linspace(0, duration, n, endpoint=False)
    body = np.sin(2 * np.pi * (155 * np.exp(-t * 20) + 46) * t) * np.exp(-t * 14)
    slap = bp_filter(np.random.default_rng(123).standard_normal(n).astype(np.float32), 450, 2600) * np.exp(-t * 36) * 0.85
    return (np.tanh((body * 1.4 + slap) * 1.3) * amp).astype(np.float32)


def sfx_chime(amp: float = 0.24) -> np.ndarray:
    dur = 0.85
    n = int(dur * SR)
    out = np.zeros(n, dtype=np.float32)
    for idx, f in enumerate((523.25, 659.25, 783.99, 1046.5)):
        start = int(idx * 0.075 * SR)
        seg_n = n - start
        t = np.linspace(0, seg_n / SR, seg_n, endpoint=False)
        out[start:] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 7.5) * amp
    return out


SFX_REGISTRY = {
    "whoosh": lambda: sfx_whoosh(),
    "pop": lambda: sfx_pop(),
    "pop_high": lambda: sfx_pop(480, 1180, 0.14, 0.50),
    "vine_boom": lambda: sfx_vine_boom(),
    "record_scratch": lambda: sfx_record_scratch(),
    "footstep": lambda: sfx_footstep(),
    "cannon": lambda: sfx_cannon(),
    "glass_clink": lambda: sfx_glass_clink(),
    "stamp_slam": lambda: sfx_stamp_slam(),
    "chime": lambda: sfx_chime(),
}


# ---------------------------------------------------------------------------
# Procedural Music Score Engine
# ---------------------------------------------------------------------------


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def synth_pizzicato(freq: float, dur: float = 0.32, amp: float = 0.22) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (
        1.0 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 8.5)
        + 0.45 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 13.0)
        + 0.20 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 19.0)
    )
    return (sig * np.minimum(1.0, t / 0.004) * amp).astype(np.float32)


def synth_bassoon(freq: float, dur: float = 0.40, amp: float = 0.20) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (
        0.9 * np.sin(2 * np.pi * freq * t)
        + 0.65 * np.sin(2 * np.pi * freq * 2 * t)
        + 0.30 * np.sin(2 * np.pi * freq * 3 * t)
    )
    return (sig * np.minimum(1.0, t / 0.015) * np.exp(-t * 4.2) * amp).astype(np.float32)


def synth_snare_tap(seed: int = 10, amp: float = 0.11) -> np.ndarray:
    dur = 0.12
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    wires = bp_filter(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 1600, 6500) * np.exp(-t * 34)
    shell = np.sin(2 * np.pi * 195 * t) * np.exp(-t * 38) * 0.45
    return ((wires + shell) * amp).astype(np.float32)


def synth_flute_note(freq: float, dur: float = 0.46, amp: float = 0.13) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    vib = 1.0 + 0.005 * np.sin(2 * np.pi * 5.2 * t)
    phase = 2 * np.pi * np.cumsum(freq * vib) / SR
    env = np.minimum(1.0, t / 0.04) * np.minimum(1.0, (dur - t) / 0.08)
    return ((np.sin(phase) + 0.18 * np.sin(2 * phase)) * np.maximum(env, 0.0) * amp).astype(np.float32)


def compose_score(total_sec: float, scene_bounds: dict, scene_moods: dict, cutouts: list[tuple[float, float]], bpm: float = 116.0):
    n = int(total_sec * SR)
    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)
    beat = 60.0 / bpm

    march_bass = [48, 55, 50, 55, 48, 55, 52, 55]
    march_melody = [72, 76, 79, 76, 74, 77, 79, 74, 72, 76, 81, 79, 77, 74, 72, 67]
    dread_bass = [45, 46, 45, 44]
    cheerful_chords = [(60, 64, 67), (65, 69, 72), (67, 71, 74), (60, 64, 67)]
    cheerful_melody = [76, 79, 81, 79, 77, 74, 76, 72]

    def mood_at(t_sec: float) -> str:
        for sc, (s0, s1) in scene_bounds.items():
            if s0 <= t_sec < s1:
                return scene_moods.get(sc, "march")
        return "march"

    t = 0.0
    step = 0
    while t < total_sec - 0.1:
        if any(c0 <= t <= c1 for c0, c1 in cutouts):
            t += beat / 2
            step += 1
            continue

        mood = mood_at(t)
        if mood == "dread":
            if step % 2 == 0:
                bs = synth_bassoon(midi_to_hz(dread_bass[(step // 2) % len(dread_bass)]), 0.42, 0.25)
                add_at(left, bs, t, 1.0)
                add_at(right, bs, t, 1.0)
            pz = synth_pizzicato(midi_to_hz(69 + (step % 2)), 0.18, 0.12)
            add_at(left, pz, t, 0.85)
            add_at(right, pz, t, 1.0)
        elif mood == "sparse":
            if step % 2 == 0:
                b_note = 48 if (step // 2) % 2 == 0 else 55
                pz = synth_pizzicato(midi_to_hz(b_note + 12), 0.30, 0.15)
                add_at(left, pz, t, 0.9)
                add_at(right, pz, t, 0.9)
        elif mood == "cheerful":
            if step % 2 == 0:
                chord = cheerful_chords[(step // 4) % len(cheerful_chords)]
                for idx, cn in enumerate(chord):
                    p = synth_pizzicato(midi_to_hz(cn), 0.38, 0.11)
                    add_at(left, p, t + idx * 0.015, 0.85)
                    add_at(right, p, t + idx * 0.015, 1.0)
                fl = synth_flute_note(midi_to_hz(cheerful_melody[(step // 2) % len(cheerful_melody)]), 0.42, 0.12)
                add_at(left, fl, t, 1.0)
                add_at(right, fl, t, 0.8)
        else:
            # Playful march (default / golden / finale)
            if step % 2 == 0:
                bs = synth_bassoon(midi_to_hz(march_bass[(step // 2) % len(march_bass)]), 0.34, 0.22)
                add_at(left, bs, t, 0.95)
                add_at(right, bs, t, 0.95)
            pz = synth_pizzicato(midi_to_hz(march_melody[step % len(march_melody)]), 0.26, 0.17 if step % 2 == 0 else 0.12)
            add_at(left, pz, t, 0.85 if step % 2 == 0 else 1.0)
            add_at(right, pz, t, 1.0 if step % 2 == 0 else 0.85)
            if mood == "snare_march" and step % 2 == 1:
                sn = synth_snare_tap(step, 0.11)
                add_at(left, sn, t, 0.9)
                add_at(right, sn, t, 0.9)

        t += beat / 2
        step += 1

    fi, fo = int(0.2 * SR), int(0.6 * SR)
    left[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    right[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    left[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    right[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    return left, right


async def synth_segment(seg: dict, default_voice: str, tmp_dir: Path):
    mp3_path = tmp_dir / f"{seg['id']}.mp3"
    wav_path = tmp_dir / f"{seg['id']}.wav"

    comm = edge_tts.Communicate(
        seg["text"],
        seg.get("voice", default_voice),
        rate=seg.get("rate", "+11%"),
        pitch=seg.get("pitch", "+1Hz"),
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
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3_path), "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(wav_path)],
        check=True,
    )
    samples = read_wav_mono(wav_path)
    if words:
        last_end = max(w["start"] + w["duration"] for w in words)
        samples = samples[: int(min(len(samples) / SR, last_end + 0.14) * SR)]
        fade_n = min(int(0.012 * SR), len(samples))
        samples[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
    return samples, words


async def build(story_path: Path):
    story = json.loads(story_path.read_text(encoding="utf-8"))
    slug = story["slug"]
    default_voice = story.get("voice", "vi-VN-NamMinhNeural")
    bpm = float(story.get("bpm", 116.0))
    solo_tokens = {s.lower() for s in story.get("soloWords", [])}
    alert_words = story.get("alertWords", [])

    story_dir = story_path.parent
    data_dir = story_dir / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    # Locate repo root (folder containing package.json) or fallback to cwd
    repo_root = story_dir
    while repo_root.parent != repo_root and not (repo_root / "package.json").exists():
        repo_root = repo_root.parent
    public_dir = repo_root / "public" / slug
    public_dir.mkdir(parents=True, exist_ok=True)

    voice_chunks = [np.zeros(int(0.25 * SR), dtype=np.float32)]
    all_words = []
    segments_meta = []
    cursor = 0.25

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for seg in story["segments"]:
            samples, words = await synth_segment(seg, default_voice, tmp_dir)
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
            pause_after = float(seg.get("pauseAfter", 0.26))
            segments_meta.append(
                {
                    "id": seg["id"],
                    "scene": seg["scene"],
                    "text": seg["text"],
                    "start": round(seg_start, 4),
                    "end": round(seg_start + seg_dur, 4),
                    "pauseAfter": pause_after,
                }
            )
            voice_chunks.append(samples)
            voice_chunks.append(np.zeros(int(pause_after * SR), dtype=np.float32))
            cursor += seg_dur + pause_after

    voice = hp_filter(np.concatenate(voice_chunks), 85.0)
    voice = voice / (np.max(np.abs(voice)) + 1e-6) * 0.84
    total_sec = len(voice) / SR
    total_frames = int(math.ceil(total_sec * FPS))

    # Preserve scene order of first appearance
    scene_order = []
    for s in segments_meta:
        if s["scene"] not in scene_order:
            scene_order.append(s["scene"])

    scene_bounds = {}
    for idx, sc in enumerate(scene_order):
        segs = [s for s in segments_meta if s["scene"] == sc]
        s0 = 0.0 if idx == 0 else max(0.0, segs[0]["start"] - 0.12)
        scene_bounds[sc] = [round(s0, 4), round(total_sec, 4)]
    for idx in range(len(scene_order) - 1):
        scene_bounds[scene_order[idx]][1] = scene_bounds[scene_order[idx + 1]][0]

    def find_word_time(substr: str, segment_id: str | None = None, fallback: float = 0.0) -> float:
        for w in all_words:
            if segment_id and w["segmentId"] != segment_id:
                continue
            if substr.lower() in w["text"].lower():
                return w["start"]
        return fallback

    # Resolve named cues + SFX placement
    sfx_l = np.zeros(len(voice), dtype=np.float32)
    sfx_r = np.zeros(len(voice), dtype=np.float32)

    def place_sfx(sig: np.ndarray, t_sec: float, gain: float = 1.0, pan: float = 0.5):
        add_at(sfx_l, sig, t_sec, gain * math.sqrt(1.0 - pan) * 1.35)
        add_at(sfx_r, sig, t_sec, gain * math.sqrt(pan) * 1.35)

    # Automatic transition whooshes (except scenes marked hardCut)
    hard_cuts = set(story.get("hardCutScenes", ["blueshift"]))
    for sc in scene_order[1:]:
        if sc not in hard_cuts:
            place_sfx(sfx_whoosh(), scene_bounds[sc][0] - 0.08, 0.85, 0.5)

    cues_out = {}
    cutouts = []
    for cue in story.get("cues", []):
        name = cue["name"]
        if "word" in cue:
            t_cue = find_word_time(cue["word"], cue.get("segmentId"), cue.get("fallback", 0.0))
        elif "scene" in cue:
            t_cue = scene_bounds.get(cue["scene"], [0.0, 0.0])[0] + float(cue.get("offset", 0.0))
        else:
            t_cue = float(cue.get("at", 0.0))
        cues_out[name] = round(t_cue, 4)
        for sfx_name in cue.get("sfx", []):
            if sfx_name in SFX_REGISTRY:
                place_sfx(SFX_REGISTRY[sfx_name](), t_cue, float(cue.get("gain", 0.92)), float(cue.get("pan", 0.5)))
        if cue.get("silenceMusic"):
            cutouts.append((t_cue - 0.12, t_cue + float(cue.get("silenceDuration", 1.05))))

    if story.get("endChime", True):
        place_sfx(sfx_chime(), max(0.0, total_sec - 1.05), 0.9, 0.5)

    music_l, music_r = compose_score(total_sec, scene_bounds, story.get("sceneMoods", {}), cutouts, bpm)

    # Smooth sidechain ducking
    win = int(0.08 * SR)
    voice_env = np.sqrt(np.convolve(voice**2, np.ones(win) / win, mode="same"))
    speech_smooth = np.clip(lp_filter(np.clip(voice_env / 0.045, 0.0, 1.0).astype(np.float32), 4.0, order=2), 0.0, 1.0)
    music_gain = 0.50 - 0.27 * speech_smooth

    mix_l = voice + music_l * music_gain + sfx_l * 0.72
    mix_r = voice + music_r * music_gain + sfx_r * 0.72
    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6)
    if peak > 0.94:
        mix_l = np.tanh(mix_l / peak * 1.08) * 0.92
        mix_r = np.tanh(mix_r / peak * 1.08) * 0.92

    write_wav_mono(public_dir / "voice.wav", voice)
    write_wav_stereo(public_dir / "final_mix.wav", mix_l, mix_r)

    # Per-frame lip-sync RMS
    spf = SR / FPS
    mouth_energy = [
        round(min(1.0, float(np.sqrt(np.mean(voice[int(f * spf) : min(len(voice), int((f + 1) * spf))] ** 2))) / 0.14), 3)
        if min(len(voice), int((f + 1) * spf)) > int(f * spf)
        else 0.0
        for f in range(total_frames)
    ]

    # 1-3 word kinetic caption chunks
    captions = []
    i = 0
    while i < len(all_words):
        seg_id = all_words[i]["segmentId"]
        chunk = [all_words[i]]
        i += 1
        is_solo = any(tok in chunk[0]["text"].lower() for tok in solo_tokens)
        while (
            not is_solo
            and i < len(all_words)
            and all_words[i]["segmentId"] == seg_id
            and len(chunk) < 3
            and sum(len(w["text"]) for w in chunk) + len(all_words[i]["text"]) <= 15
            and all_words[i]["start"] - chunk[-1]["end"] < 0.22
        ):
            if any(tok in all_words[i]["text"].lower() for tok in solo_tokens):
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
        "slug": slug,
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "durationSec": round(total_sec, 4),
        "totalFrames": total_frames,
        "scenes": scene_bounds,
        "cues": cues_out,
        "alertWords": alert_words,
        "segments": segments_meta,
        "words": all_words,
        "captions": captions,
        "mouthEnergy": mouth_energy,
    }
    (data_dir / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK [{slug}]: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps), {len(all_words)} words, {len(captions)} captions")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 build_audio_from_story.py path/to/story.json")
        sys.exit(1)
    asyncio.run(build(Path(sys.argv[1]).resolve()))
