#!/usr/bin/env python3
"""宣传片的声音：手机录到的房间底噪 + 很稀的玻璃音色旋律 + 镜头大动时的风声。
卡住的那两秒多音乐全停，只剩房间声；走完时一个和弦；片尾落在一个主音上。
全部用合成音色（onetake 技能的 sfx_palette），没有用任何外部音频素材。
用法：python3 film/sound.py  → film/out/sound.wav
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.expanduser("~/.claude/skills/onetake/scripts"))
from sfx_palette import Score, glass, air, wood, sub, bubble, lp, hp, SR  # noqa: E402

DUR = 17.6
here = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(20261201)
s = Score(dur=DUR, T60=1.6)

def tone(f, dur, bright=0.6):
    return glass(f, dur, bright)

def pad(freqs, dur, attack=1.2, release=1.6):
    """柔和的长音：每个音两条轻微失谐的正弦 + 一点三次泛音，慢起慢收"""
    n = int(SR * dur); t = np.arange(n) / SR; x = np.zeros(n)
    for f in freqs:
        for d in (-0.18, 0.21):
            ph = 2 * np.pi * (f + d) * t + 0.4 * np.sin(2 * np.pi * 0.17 * t)
            x += np.sin(ph) + 0.12 * np.sin(3 * ph)
    env = np.minimum(1, t / attack) * np.minimum(1, (dur - t) / release)
    x = lp(x * np.clip(env, 0, 1), 1800)
    return x / (np.abs(x).max() + 1e-9)

# 房间底噪：贯穿全片，粉红一点的低频空调声 + 很轻的高频嘶声，首尾淡入淡出
n = int(SR * DUR); t = np.arange(n) / SR
room = lp(rng.standard_normal(n), 420, 2) * 1.0 + hp(lp(rng.standard_normal(n), 7000), 3000) * 0.08
room *= np.minimum(1, t / 0.6) * np.minimum(1, (DUR - t) / 0.5)
room /= np.abs(room).max()
s.place(room, 0.0, gain=0.10, send=0.05)

# 手机对上焦的一声很轻的“嗒”
s.place(wood(1400, 0.05), 0.86, gain=0.10, send=0.1)

# D 大调五声音阶，蜗牛在爬的时候稀稀落落地响
D = {"A4": 440.0, "B4": 493.9, "D5": 587.3, "E5": 659.3, "F#5": 740.0, "A5": 880.0, "B5": 987.8, "D6": 1174.7}
crawl1 = [(0.35, "D5"), (1.25, "F#5"), (2.05, "A5"), (2.55, "E5"), (3.45, "D5"), (4.35, "B4"), (4.95, "D5"), (5.6, "E5")]
for tt, nn in crawl1:
    s.place(tone(D[nn], 1.6, 0.5), tt, gain=0.13 + rng.uniform(-0.02, 0.02), pan=rng.uniform(-0.25, 0.25), send=0.5)
s.place(pad([D["D5"] / 2, D["A4"] / 2, D["F#5"] / 2], 6.3, 1.5, 0.5), 0.0, gain=0.06, send=0.6)   # 卡住前收掉

# 镜头压低到贴着屏幕
s.place(air(1.3, 900, 260, 1.2, 0.55), 2.35, gain=0.22, pan=0.2, pan_to=-0.2, send=0.5)

# 卡住：音乐收掉，只剩房间声；一口很轻的低音“呼吸”
s.place(sub(55, 1.4), 6.15, gain=0.08, send=0.4)

# 恢复：旋律回来，更密、往上走
crawl2 = [(8.45, "D5"), (8.9, "E5"), (9.35, "F#5"), (9.85, "A5"), (10.4, "F#5"), (10.85, "A5"), (11.3, "B5"), (11.75, "A5"), (12.2, "B5"), (12.6, "D6")]
for tt, nn in crawl2:
    s.place(tone(D[nn], 1.4, 0.55), tt, gain=0.12 + rng.uniform(-0.02, 0.02), pan=rng.uniform(-0.3, 0.3), send=0.5)
s.place(air(1.1, 300, 1400, 1.3, 0.4), 8.4, gain=0.2, pan=-0.3, pan_to=0.2, send=0.5)
s.place(pad([D["D5"] / 2, D["F#5"] / 2, D["A5"] / 2], 5.0, 0.8, 1.2), 8.4, gain=0.05, send=0.6)

# 走完：和弦
for f, g in ((D["D5"], 0.12), (D["F#5"], 0.1), (D["A5"], 0.09), (D["D6"], 0.07)):
    s.place(tone(f, 2.6, 0.7), 12.97, gain=g, send=0.6)
s.place(sub(73, 1.0), 12.97, gain=0.07, send=0.3)

# 镜头升到右上角，壳滚开、GitHub 露出来
s.place(air(1.6, 280, 2200, 1.2, 0.5), 13.2, gain=0.22, pan=-0.1, pan_to=0.4, send=0.5)
for i, tt in enumerate(np.linspace(13.6, 15.5, 7)):
    s.place(wood(900 + i * 60, 0.04), float(tt), gain=0.035, pan=0.35, send=0.3)   # 壳滚动时的细碎声
s.place(bubble(620, 0.25), 15.62, gain=0.12, pan=0.3, send=0.4)

# 拉远到首屏，落在主音上
s.place(air(1.6, 1600, 280, 1.1, 0.35), 15.4, gain=0.2, pan=0.3, pan_to=0.0, send=0.55)
s.place(pad([D["D5"] / 4, D["D5"] / 2, D["A4"] / 2, D["F#5"] / 2], 2.0, 0.6, 0.9), 15.6, gain=0.07, send=0.7)
s.place(tone(D["D5"], 2.2, 0.4), 16.95, gain=0.13, send=0.7)

os.makedirs(os.path.join(here, "out"), exist_ok=True)
s.write(os.path.join(here, "out", "sound.wav"))
print("wrote film/out/sound.wav")
