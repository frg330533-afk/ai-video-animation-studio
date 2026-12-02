#!/usr/bin/env python3
"""
100% Code-Driven Historical Audio Engine for "Sử Việt 60 Giây — Bạch Đằng 1288".

Synthesizes:
  1. Vietnamese narrator (edge-tts vi-VN-NamMinhNeural) with WordBoundary millisecond sync
  2. Custom Vietnamese pentatonic score (đàn tranh plucked strings + heroic trống trận war drums)
  3. Historical Battle & River Foley SFX (water splash, tide surge, wooden mallet hammering,
     hull wood splintering crack, fire arrow volley, war drums, vine boom, stamp slam)
  4. Broadcast stereo mix (48 kHz WAV) with smooth sidechain ducking
  5. data/timeline.json consumed by Remotion 2D scenes + live lip-sync + kinetic captions
"""

import asyncio
import json
import math
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts
import numpy as np
from scipy.signal import butter, filtfilt

SR = 48000
FPS = 30

VIDEO_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = VIDEO_DIR.parents[2]
STORY_PATH = VIDEO_DIR / "story.json"
DATA_DIR = VIDEO_DIR / "data"
PUBLIC_DIR = REPO_ROOT / "public" / "bach-dang-1288"


def read_wav_mono(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        ch = wf.getnchannels()
        raw = wf.readframes(wf.getnframes())
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    return data.reshape(-1, ch).mean(axis=1) if ch > 1 else data


def write_wav_mono(path: Path, sig: np.ndarray):
    pcm = (np.clip(sig, -0.98, 0.98) * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray):
    pcm = (np.clip(np.stack([left, right], axis=1), -0.98, 0.98) * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def lp(x: np.ndarray, cutoff: float, order: int = 3) -> np.ndarray:
    b, a = butter(order, min(cutoff / (SR / 2), 0.95), btype="low")
    return filtfilt(b, a, x).astype(np.float32)


def hp(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    b, a = butter(order, max(cutoff / (SR / 2), 0.001), btype="high")
    return filtfilt(b, a, x).astype(np.float32)


def bp(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    b, a = butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.95)], btype="band")
    return filtfilt(b, a, x).astype(np.float32)


def add_at(buf: np.ndarray, sig: np.ndarray, t_sec: float, gain: float = 1.0):
    s = int(t_sec * SR)
    if s < 0 or s >= len(buf):
        return
    e = min(len(buf), s + len(sig))
    buf[s:e] += sig[: e - s] * gain


# ---------------------------------------------------------------------------
# Historical & River Procedural SFX
# ---------------------------------------------------------------------------


def sfx_whoosh(dur: float = 0.26, amp: float = 0.28) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.default_rng(11).standard_normal(n).astype(np.float32)
    sig = bp(noise, 320, 1750) * (np.sin(np.pi * t / dur) ** 1.5)
    return (sig * amp * 2.1).astype(np.float32)


def sfx_pop(f0: float = 380.0, f1: float = 860.0, dur: float = 0.11, amp: float = 0.40) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = f0 + (f1 - f0) * (1 - np.exp(-t * 32))
    env = np.exp(-t * 34) * np.minimum(1.0, t / 0.004)
    return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * env * amp).astype(np.float32)


def sfx_vine_boom(dur: float = 1.05, amp: float = 0.56) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 122.0 * np.exp(-t * 4.4) + 38.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.tanh((np.sin(phase) + 0.35 * np.sin(2 * phase)) * 1.7) * np.exp(-t * 2.9)
    punch = lp(np.random.default_rng(7).standard_normal(n).astype(np.float32), 240) * np.exp(-t * 26) * 0.55
    return ((sub + punch) * amp).astype(np.float32)


def sfx_record_scratch(dur: float = 0.28, amp: float = 0.28) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 1280.0 * np.exp(-t * 8.5) + 190.0 * np.sin(2 * np.pi * 14 * t) + 180.0
    phase = 2 * np.pi * np.cumsum(np.maximum(freq, 60.0)) / SR
    saw = (2.0 * ((phase / (2 * np.pi)) % 1.0) - 1.0).astype(np.float32)
    return (bp(saw, 450, 3400) * np.sin(np.pi * t / dur) * amp).astype(np.float32)


def sfx_war_drum(dur: float = 0.65, amp: float = 0.52) -> np.ndarray:
    """Deep Vietnamese Trống Trận war drum hit."""
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 112.0 * np.exp(-t * 14.0) + 64.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    body = (np.sin(phase) + 0.35 * np.sin(1.58 * phase)) * np.exp(-t * 5.6)
    skin = bp(np.random.default_rng(23).standard_normal(n).astype(np.float32), 220, 1200) * np.exp(-t * 36) * 0.6
    return (np.tanh((body + skin) * 1.35) * amp).astype(np.float32)


def sfx_wood_hammer(seed: int = 31, amp: float = 0.44) -> np.ndarray:
    """Mallet hammering iron-tipped wooden stake into wet riverbed."""
    dur = 0.24
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    wood = (np.sin(2 * np.pi * 240 * t) + 0.55 * np.sin(2 * np.pi * 590 * t)) * np.exp(-t * 28)
    clack = bp(np.random.default_rng(seed).standard_normal(n).astype(np.float32), 800, 3200) * np.exp(-t * 48) * 0.9
    thud = np.sin(2 * np.pi * 88 * t) * np.exp(-t * 22) * 0.7
    return (np.tanh((wood + clack + thud) * 1.2) * amp).astype(np.float32)


def sfx_water_splash(dur: float = 0.72, amp: float = 0.36) -> np.ndarray:
    """Heavy river splash / hull impact in water."""
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.default_rng(55).standard_normal(n).astype(np.float32)
    low = bp(noise, 180, 680) * np.exp(-t * 6.5)
    spray = bp(noise, 1200, 5200) * np.exp(-t * 4.5) * np.minimum(1.0, t / 0.035)
    return ((low * 1.4 + spray * 1.1) * amp).astype(np.float32)


def sfx_water_surge(dur: float = 1.15, amp: float = 0.30) -> np.ndarray:
    """Swelling / ebbing tidal current sound."""
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = np.random.default_rng(66).standard_normal(n).astype(np.float32)
    env = np.sin(np.pi * t / dur) ** 1.2
    sig = bp(noise, 260, 1650) * env * 2.1
    return (sig * amp).astype(np.float32)


def sfx_wood_crack(dur: float = 0.58, amp: float = 0.54) -> np.ndarray:
    """Ship hull splintering on iron-tipped stakes (RẮC!!)."""
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(77)
    out = np.zeros(n, dtype=np.float32)
    # Rapid series of crisp wood snaps + heavy hull thud
    for offset, gain in [(0.0, 1.0), (0.045, 0.8), (0.095, 0.9), (0.16, 0.55)]:
        st = int(offset * SR)
        ln = min(int(0.08 * SR), n - st)
        tt = np.linspace(0, ln / SR, ln, endpoint=False)
        snap = bp(rng.standard_normal(ln).astype(np.float32), 900, 4800) * np.exp(-tt * 55)
        out[st : st + ln] += snap * gain * 1.8
    hull_thud = np.sin(2 * np.pi * (115 * np.exp(-t * 14) + 44) * t) * np.exp(-t * 9) * 0.9
    return (np.tanh((out + hull_thud) * 1.4) * amp).astype(np.float32)


def sfx_arrow_volley(dur: float = 0.65, amp: float = 0.32) -> np.ndarray:
    """Multiple whistling fire arrows flying across river."""
    n = int(dur * SR)
    out = np.zeros(n, dtype=np.float32)
    for i, off in enumerate((0.0, 0.11, 0.21, 0.34)):
        seg = sfx_whoosh(0.18, 0.34)
        add_at(out, seg, off, 0.85 - i * 0.1)
    return (out * amp * 1.8).astype(np.float32)


def sfx_stamp_slam(dur: float = 0.36, amp: float = 0.52) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    body = np.sin(2 * np.pi * (150 * np.exp(-t * 20) + 46) * t) * np.exp(-t * 14)
    slap = bp(np.random.default_rng(123).standard_normal(n).astype(np.float32), 450, 2600) * np.exp(-t * 36) * 0.85
    return (np.tanh((body * 1.4 + slap) * 1.3) * amp).astype(np.float32)


def sfx_chime(amp: float = 0.22) -> np.ndarray:
    """Heroic Vietnamese pentatonic resolution chime (D5-F5-A5-D6)."""
    dur = 1.05
    n = int(dur * SR)
    out = np.zeros(n, dtype=np.float32)
    for idx, f in enumerate((587.33, 698.46, 880.0, 1174.66)):
        s = int(idx * 0.09 * SR)
        ln = n - s
        t = np.linspace(0, ln / SR, ln, endpoint=False)
        out[s:] += (np.sin(2 * np.pi * f * t) + 0.32 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 6.5) * amp
    return out


SFX_REGISTRY = {
    "whoosh": lambda: sfx_whoosh(),
    "pop": lambda: sfx_pop(),
    "pop_high": lambda: sfx_pop(480, 1120, 0.13, 0.45),
    "vine_boom": lambda: sfx_vine_boom(),
    "record_scratch": lambda: sfx_record_scratch(),
    "war_drum": lambda: sfx_war_drum(),
    "wood_hammer": lambda: sfx_wood_hammer(),
    "water_splash": lambda: sfx_water_splash(),
    "water_surge": lambda: sfx_water_surge(),
    "wood_crack": lambda: sfx_wood_crack(),
    "arrow_volley": lambda: sfx_arrow_volley(),
    "stamp_slam": lambda: sfx_stamp_slam(),
    "chime": lambda: sfx_chime(),
}


# ---------------------------------------------------------------------------
# Vietnamese Pentatonic Đàn Tranh + Trống Trận Heroic Score
# ---------------------------------------------------------------------------


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def synth_dan_tranh(freq: float, dur: float = 0.65, amp: float = 0.20) -> np.ndarray:
    """Bright expressive plucked Vietnamese zither (Đàn Tranh) timbre."""
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    # Subtle expressive pitch bend on pluck onset
    bend = 1.0 + 0.012 * np.exp(-t * 28)
    phase = 2 * np.pi * np.cumsum(freq * bend) / SR
    sig = (
        1.0 * np.sin(phase) * np.exp(-t * 4.8)
        + 0.55 * np.sin(2 * phase) * np.exp(-t * 7.8)
        + 0.32 * np.sin(3 * phase) * np.exp(-t * 11.5)
        + 0.16 * np.sin(4 * phase) * np.exp(-t * 16.0)
        + 0.08 * np.sin(5 * phase) * np.exp(-t * 22.0)
    )
    return (sig * np.minimum(1.0, t / 0.003) * amp).astype(np.float32)


def synth_low_drone_drum(freq: float = 73.42, dur: float = 0.50, amp: float = 0.24) -> np.ndarray:
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.45 * np.exp(-t * 18))
    phase = 2 * np.pi * np.cumsum(f) / SR
    return (np.tanh((np.sin(phase) + 0.3 * np.sin(2 * phase)) * 1.2) * np.exp(-t * 6.2) * amp).astype(np.float32)


def synth_woodblock(freq: float = 760.0, amp: float = 0.11) -> np.ndarray:
    dur = 0.08
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    return ((np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 1.62 * t)) * np.exp(-t * 48) * amp).astype(np.float32)


def compose_bach_dang_score(total_sec: float, scene_bounds: dict, scene_moods: dict, cutouts: list[tuple[float, float]], bpm: float = 108.0):
    n = int(total_sec * SR)
    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)
    beat = 60.0 / bpm

    # D minor pentatonic (D, F, G, A, C) — iconic heroic Vietnamese historical scale!
    heroic_mel = [62, 65, 69, 67, 65, 62, 60, 62, 69, 72, 74, 72, 69, 67, 65, 62]
    stealth_mel = [62, 65, 62, 60, 57, 60, 62, 65]
    calm_mel = [74, 72, 69, 67, 65, 69, 72, 69]
    climax_mel = [74, 74, 72, 69, 72, 74, 77, 74, 72, 69, 67, 69, 65, 67, 62, 69]

    def mood_at(t_sec: float) -> str:
        for sc, (s0, s1) in scene_bounds.items():
            if s0 <= t_sec < s1:
                return scene_moods.get(sc, "heroic_tense")
        return "heroic_cadence"

    t = 0.0
    step = 0
    while t < total_sec - 0.12:
        if any(c0 <= t <= c1 for c0, c1 in cutouts):
            t += beat / 2
            step += 1
            continue

        mood = mood_at(t)
        if mood in ("heroic_tense", "war_drums", "chase_drums", "battle_climax"):
            # Driving Trống Trận war drums + Đàn Tranh heroic pentatonic motif
            if step % 2 == 0:
                dr = synth_low_drone_drum(73.42 if (step // 2) % 4 != 3 else 65.41, 0.45, 0.28 if mood == "battle_climax" else 0.22)
                add_at(left, dr, t, 1.0)
                add_at(right, dr, t, 1.0)
            if mood in ("chase_drums", "battle_climax") and step % 2 == 1:
                wb = synth_woodblock(740 if step % 4 == 1 else 920, 0.13)
                add_at(left, wb, t, 0.8)
                add_at(right, wb, t, 1.0)
            mel = climax_mel if mood == "battle_climax" else heroic_mel
            if step % 2 == 0 or mood == "battle_climax":
                dt = synth_dan_tranh(midi_to_hz(mel[step % len(mel)]), 0.55, 0.18 if step % 2 == 0 else 0.12)
                add_at(left, dt, t, 0.82 if step % 2 == 0 else 1.0)
                add_at(right, dt, t, 1.0 if step % 2 == 0 else 0.82)

        elif mood == "stealth_night":
            # Quiet suspenseful night plucks + subtle woodblock ticking
            if step % 4 == 0:
                dt = synth_dan_tranh(midi_to_hz(stealth_mel[(step // 4) % len(stealth_mel)]), 0.72, 0.15)
                add_at(left, dt, t, 0.9)
                add_at(right, dt, t, 0.9)
            if step % 2 == 1:
                wb = synth_woodblock(620, 0.08)
                add_at(left, wb, t, 1.0)
                add_at(right, wb, t, 0.75)

        elif mood == "calm_water":
            # Flowing gentle river đàn tranh arpeggios
            if step % 2 == 0:
                dt = synth_dan_tranh(midi_to_hz(calm_mel[(step // 2) % len(calm_mel)]), 0.75, 0.15)
                add_at(left, dt, t, 1.0 if (step // 2) % 2 == 0 else 0.75)
                add_at(right, dt, t, 0.75 if (step // 2) % 2 == 0 else 1.0)

        else:
            # Heroic dignified cadence for finale
            if step % 4 == 0:
                dr = synth_low_drone_drum(73.42, 0.55, 0.22)
                add_at(left, dr, t, 1.0)
                add_at(right, dr, t, 1.0)
            if step % 2 == 0:
                dt = synth_dan_tranh(midi_to_hz(heroic_mel[(step // 2) % len(heroic_mel)]), 0.68, 0.18)
                add_at(left, dt, t, 0.9)
                add_at(right, dt, t, 0.95)

        t += beat / 2
        step += 1

    fi, fo = int(0.2 * SR), int(0.7 * SR)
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
        rate=seg.get("rate", "+10%"),
        pitch=seg.get("pitch", "+0Hz"),
        boundary="WordBoundary",
    )
    words = []
    buf = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            buf.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            words.append({"text": chunk["text"], "start": chunk["offset"] / 1e7, "duration": chunk["duration"] / 1e7})
    mp3_path.write_bytes(buf)
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3_path), "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(wav_path)],
        check=True,
    )
    samples = read_wav_mono(wav_path)
    if words:
        last_end = max(w["start"] + w["duration"] for w in words)
        samples = samples[: int(min(len(samples) / SR, last_end + 0.14) * SR)]
        fn = min(int(0.012 * SR), len(samples))
        samples[-fn:] *= np.linspace(1.0, 0.0, fn, dtype=np.float32)
    return samples, words


async def main():
    story = json.loads(STORY_PATH.read_text(encoding="utf-8"))
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

    # Copy bundled BeVietnamPro fonts into public folder as well
    for ttf in (VIDEO_DIR / "assets").glob("*.ttf"):
        (PUBLIC_DIR / ttf.name).write_bytes(ttf.read_bytes())

    voice_chunks = [np.zeros(int(0.25 * SR), dtype=np.float32)]
    all_words = []
    segments_meta = []
    cursor = 0.25

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for seg in story["segments"]:
            samples, words = await synth_segment(seg, story["voice"], tmp_dir)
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

    voice = hp(np.concatenate(voice_chunks), 85.0)
    voice = voice / (np.max(np.abs(voice)) + 1e-6) * 0.84
    total_sec = len(voice) / SR
    total_frames = int(math.ceil(total_sec * FPS))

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

    def find_word_time(substr: str, seg_id: str | None = None, fallback: float = 0.0) -> float:
        for w in all_words:
            if seg_id and w["segmentId"] != seg_id:
                continue
            if substr.lower() in w["text"].lower():
                return w["start"]
        return fallback

    sfx_l = np.zeros(len(voice), dtype=np.float32)
    sfx_r = np.zeros(len(voice), dtype=np.float32)

    def place_sfx(sig: np.ndarray, t_sec: float, gain: float = 1.0, pan: float = 0.5):
        add_at(sfx_l, sig, t_sec, gain * math.sqrt(1.0 - pan) * 1.35)
        add_at(sfx_r, sig, t_sec, gain * math.sqrt(pan) * 1.35)

    hard_cuts = set(story.get("hardCutScenes", []))
    for sc in scene_order[1:]:
        if sc not in hard_cuts:
            place_sfx(sfx_whoosh(), scene_bounds[sc][0] - 0.08, 0.82, 0.5)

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
                place_sfx(SFX_REGISTRY[sfx_name](), t_cue, float(cue.get("gain", 0.90)), float(cue.get("pan", 0.5)))
        if cue.get("silenceMusic"):
            cutouts.append((t_cue - 0.10, t_cue + float(cue.get("silenceDuration", 1.0))))

    place_sfx(sfx_chime(), max(0.0, total_sec - 1.15), 0.9, 0.5)

    music_l, music_r = compose_bach_dang_score(total_sec, scene_bounds, story["sceneMoods"], cutouts, float(story["bpm"]))

    win = int(0.08 * SR)
    voice_env = np.sqrt(np.convolve(voice**2, np.ones(win) / win, mode="same"))
    speech_smooth = np.clip(lp(np.clip(voice_env / 0.045, 0.0, 1.0).astype(np.float32), 4.0, order=2), 0.0, 1.0)
    music_gain = 0.50 - 0.27 * speech_smooth

    mix_l = voice + music_l * music_gain + sfx_l * 0.72
    mix_r = voice + music_r * music_gain + sfx_r * 0.72
    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6)
    if peak > 0.94:
        mix_l = np.tanh(mix_l / peak * 1.08) * 0.92
        mix_r = np.tanh(mix_r / peak * 1.08) * 0.92

    write_wav_mono(PUBLIC_DIR / "voice.wav", voice)
    write_wav_stereo(PUBLIC_DIR / "final_mix.wav", mix_l, mix_r)

    spf = SR / FPS
    mouth_energy = [
        round(min(1.0, float(np.sqrt(np.mean(voice[int(f * spf) : min(len(voice), int((f + 1) * spf))] ** 2))) / 0.14), 3)
        if min(len(voice), int((f + 1) * spf)) > int(f * spf)
        else 0.0
        for f in range(total_frames)
    ]

    solo_tokens = {s.lower() for s in story.get("soloWords", [])}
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
        "slug": "bach-dang-1288",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "durationSec": round(total_sec, 4),
        "totalFrames": total_frames,
        "scenes": scene_bounds,
        "cues": cues_out,
        "alertWords": story.get("alertWords", []),
        "segments": segments_meta,
        "words": all_words,
        "captions": captions,
        "mouthEnergy": mouth_energy,
    }
    (DATA_DIR / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK [bach-dang-1288]: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps)")
    print("Scenes:", json.dumps(scene_bounds, indent=2))
    print("Cues:", json.dumps(cues_out, indent=2))
    print(f"Words: {len(all_words)}, Captions: {len(captions)}")


if __name__ == "__main__":
    asyncio.run(main())
