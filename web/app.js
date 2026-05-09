const elements = {
    canvas: document.getElementById("battlefield"),
    networkStatus: document.getElementById("networkStatus"),
    playerName: document.getElementById("playerName"),
    planeOptions: document.getElementById("planeOptions"),
    startButton: document.getElementById("startButton"),
    pauseButton: document.getElementById("pauseButton"),
    specialButton: document.getElementById("specialButton"),
    refreshButton: document.getElementById("refreshButton"),
    statusText: document.getElementById("statusText"),
    scoreValue: document.getElementById("scoreValue"),
    killsValue: document.getElementById("killsValue"),
    comboValue: document.getElementById("comboValue"),
    levelValue: document.getElementById("levelValue"),
    hpText: document.getElementById("hpText"),
    hpFill: document.getElementById("hpFill"),
    energyText: document.getElementById("energyText"),
    energyFill: document.getElementById("energyFill"),
    survivalValue: document.getElementById("survivalValue"),
    leaderboardList: document.getElementById("leaderboardList"),
    resultSummary: document.getElementById("resultSummary"),
    desktopControls: document.getElementById("desktopControls"),
    mobileControls: document.getElementById("mobileControls"),
    tipsList: document.getElementById("tipsList"),
};

const defaultConfig = {
    desktopControls: [
        "WASD 或方向键移动战机",
        "空格释放全屏清弹技能",
        "点击暂停按钮可以随时暂停战斗",
    ],
    mobileControls: [
        "按住战场任意位置拖动战机",
        "右下角技能按钮满能量后可释放",
        "手机网络一般时也能先进入离线战斗",
    ],
    tips: [
        "战机默认自动射击，重点是走位闪避。",
        "连续击落敌机会增加连击和得分倍率。",
        "开始前可在机库切换 3 种战机外观，性能保持一致。",
    ],
};

const playerPlaneStyles = {
    skybolt: {
        id: "skybolt",
        name: "苍穹之矛",
        role: "高速截击型",
        description: "冷白机鼻配电光青翼，像高速拦截机一样利落，弹道是冰蓝脉冲。",
        tagline: "冷光脉冲",
        hull: "skybolt",
        card: {
            panel: "#0b2231",
            panel2: "#08141f",
            glow: "rgba(118, 244, 255, 0.26)",
            border: "rgba(118, 244, 255, 0.24)",
            accent: "#76f4ff",
            badge: "rgba(118, 244, 255, 0.18)",
        },
        shots: {
            width: 6,
            height: 24,
            color: "#92fbff",
            core: "#ffffff",
        },
        colors: {
            primary: "#ffffff",
            secondary: "#8af7ff",
            accent: "#1aa7d6",
            canopy: "#082434",
            engine: "#79fdff",
            engineHot: "#ffffff",
            glow: "rgba(120, 250, 255, 0.34)",
            trail: "rgba(111, 252, 255, 0.3)",
        },
    },
    sunflare: {
        id: "sunflare",
        name: "赤焰凤凰",
        role: "爆炎突击型",
        description: "金红机翼配分叉尾焰，视觉冲击更强，射线像炽热燃烧的焰羽。",
        tagline: "爆炎喷射",
        hull: "phoenix",
        card: {
            panel: "#30160f",
            panel2: "#170b09",
            glow: "rgba(255, 163, 94, 0.24)",
            border: "rgba(255, 179, 106, 0.24)",
            accent: "#ffb56a",
            badge: "rgba(255, 181, 106, 0.18)",
        },
        shots: {
            width: 7,
            height: 24,
            color: "#ffb15c",
            core: "#fff4cb",
        },
        colors: {
            primary: "#fff1c4",
            secondary: "#ff9752",
            accent: "#d74d28",
            canopy: "#34140b",
            engine: "#ffd873",
            engineHot: "#fff8dd",
            glow: "rgba(255, 170, 95, 0.34)",
            trail: "rgba(255, 145, 88, 0.32)",
        },
    },
    jadephantom: {
        id: "jadephantom",
        name: "翡翠幻影",
        role: "刀锋游猎型",
        description: "青绿刀锋机翼和隐锋尾舵更有未来感，弹道像离子切线一样干净。",
        tagline: "离子刃流",
        hull: "wraith",
        card: {
            panel: "#0d241f",
            panel2: "#071510",
            glow: "rgba(111, 255, 202, 0.22)",
            border: "rgba(111, 255, 202, 0.22)",
            accent: "#78ffd0",
            badge: "rgba(111, 255, 202, 0.16)",
        },
        shots: {
            width: 6,
            height: 25,
            color: "#80ffca",
            core: "#effff7",
        },
        colors: {
            primary: "#ddfff5",
            secondary: "#62efc1",
            accent: "#0c8e78",
            canopy: "#05211c",
            engine: "#9fffd8",
            engineHot: "#f4fff8",
            glow: "rgba(111, 255, 202, 0.32)",
            trail: "rgba(99, 255, 190, 0.3)",
        },
    },
};

const enemyVisualStyles = {
    scout: {
        primary: "#ff9479",
        secondary: "#ff5f7d",
        accent: "#ffd8cb",
        shadow: "#5e1d31",
        canopy: "#2c0811",
        engine: "#ffca89",
        bullet: "#ff7d94",
        core: "#fff1da",
        glow: "rgba(255, 125, 148, 0.22)",
    },
    striker: {
        primary: "#ff7f98",
        secondary: "#ca4368",
        accent: "#ffc4d4",
        shadow: "#5b1530",
        canopy: "#240510",
        engine: "#ffaf77",
        bullet: "#ff7185",
        core: "#fff0f5",
        glow: "rgba(255, 113, 133, 0.24)",
    },
    heavy: {
        primary: "#ffd274",
        secondary: "#ff9353",
        accent: "#fff0b7",
        shadow: "#6c341d",
        canopy: "#2f1507",
        engine: "#ffe08d",
        bullet: "#ffc86a",
        core: "#fff7d7",
        glow: "rgba(255, 200, 106, 0.24)",
    },
    boss: {
        primary: "#fff1a8",
        secondary: "#ffb45f",
        accent: "#fff6cf",
        shadow: "#86441e",
        canopy: "#40200d",
        engine: "#ffe694",
        bullet: "#ffd582",
        core: "#fffdf1",
        glow: "rgba(255, 213, 130, 0.28)",
    },
};

const battleSceneThemes = [
    {
        name: "高空晨曦",
        skyTop: [7, 16, 31],
        skyMid: [18, 56, 93],
        skyBottom: [232, 121, 78],
        glowLeft: [90, 224, 255, 0.16],
        glowRight: [255, 190, 107, 0.24],
        haze: [255, 214, 175, 0.12],
        cloud: [255, 226, 198, 0.12],
        streak: [255, 245, 225, 0.16],
        grid: [128, 228, 255, 0.08],
        ridge: [28, 50, 88, 0.72],
        star: [236, 245, 255],
        accent: [143, 237, 255, 1],
        label: [243, 250, 255, 0.94],
        leftOrbX: 0.18,
        leftOrbY: 0.15,
        leftOrbR: 108,
        rightOrbX: 0.82,
        rightOrbY: 0.2,
        rightOrbR: 92,
    },
    {
        name: "极光断层",
        skyTop: [4, 17, 22],
        skyMid: [8, 54, 66],
        skyBottom: [44, 141, 121],
        glowLeft: [96, 255, 205, 0.16],
        glowRight: [173, 255, 141, 0.18],
        haze: [168, 255, 225, 0.1],
        cloud: [187, 255, 229, 0.12],
        streak: [205, 255, 235, 0.14],
        grid: [122, 255, 209, 0.08],
        ridge: [14, 53, 58, 0.74],
        star: [226, 255, 244],
        accent: [133, 255, 214, 1],
        label: [237, 255, 247, 0.94],
        leftOrbX: 0.12,
        leftOrbY: 0.18,
        leftOrbR: 118,
        rightOrbX: 0.86,
        rightOrbY: 0.13,
        rightOrbR: 102,
    },
    {
        name: "赤焰流层",
        skyTop: [24, 8, 18],
        skyMid: [82, 20, 49],
        skyBottom: [214, 86, 50],
        glowLeft: [255, 125, 82, 0.16],
        glowRight: [255, 208, 112, 0.18],
        haze: [255, 187, 145, 0.1],
        cloud: [255, 203, 163, 0.11],
        streak: [255, 223, 176, 0.15],
        grid: [255, 144, 114, 0.08],
        ridge: [76, 28, 32, 0.74],
        star: [255, 236, 220],
        accent: [255, 174, 117, 1],
        label: [255, 242, 232, 0.94],
        leftOrbX: 0.2,
        leftOrbY: 0.12,
        leftOrbR: 94,
        rightOrbX: 0.79,
        rightOrbY: 0.24,
        rightOrbR: 124,
    },
    {
        name: "电离夜幕",
        skyTop: [4, 10, 24],
        skyMid: [14, 26, 68],
        skyBottom: [28, 72, 123],
        glowLeft: [84, 140, 255, 0.14],
        glowRight: [80, 234, 255, 0.14],
        haze: [132, 197, 255, 0.08],
        cloud: [173, 216, 255, 0.11],
        streak: [190, 227, 255, 0.12],
        grid: [118, 189, 255, 0.08],
        ridge: [16, 28, 70, 0.76],
        star: [226, 239, 255],
        accent: [121, 198, 255, 1],
        label: [236, 245, 255, 0.94],
        leftOrbX: 0.16,
        leftOrbY: 0.18,
        leftOrbR: 102,
        rightOrbX: 0.84,
        rightOrbY: 0.16,
        rightOrbR: 108,
    },
];

const defaultPlaneId = "skybolt";

function normalizePlaneId(planeId) {
    return playerPlaneStyles[planeId] ? planeId : defaultPlaneId;
}

function getPlayerPlaneStyle(planeId) {
    return playerPlaneStyles[normalizePlaneId(planeId)];
}

function getEnemyVisualStyle(kind) {
    return enemyVisualStyles[kind] || enemyVisualStyles.scout;
}

const state = {
    sessionId: "",
    playerName: localStorage.getItem("plane-battle.player") || "王牌飞行员",
    playerPlaneId: normalizePlaneId(localStorage.getItem("plane-battle.plane")),
    leaderboard: [],
    loading: false,
    online: false,
};

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function lerp(start, end, t) {
    return start + (end - start) * t;
}

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function distanceSquared(ax, ay, bx, by) {
    const dx = ax - bx;
    const dy = ay - by;
    return dx * dx + dy * dy;
}

function formatSeconds(seconds) {
    return `${seconds.toFixed(1)}s`;
}

function easeInOut(value) {
    const t = clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
}

function mixColor(fromColor, toColor, t) {
    const alphaFrom = fromColor.length > 3 ? fromColor[3] : 1;
    const alphaTo = toColor.length > 3 ? toColor[3] : 1;
    return [
        lerp(fromColor[0], toColor[0], t),
        lerp(fromColor[1], toColor[1], t),
        lerp(fromColor[2], toColor[2], t),
        lerp(alphaFrom, alphaTo, t),
    ];
}

function colorToRgba(color, alphaScale = 1) {
    const alpha = (color.length > 3 ? color[3] : 1) * alphaScale;
    return `rgba(${Math.round(color[0])}, ${Math.round(color[1])}, ${Math.round(color[2])}, ${alpha.toFixed(3)})`;
}

class SceneSoundController {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.noiseBuffer = null;
        this.activated = false;
        this.supported = typeof window !== "undefined" && !!(window.AudioContext || window.webkitAudioContext);
        this.notes = [493.88, 587.33, 659.25, 783.99];
        this.lastFireAt = -Infinity;
        this.lastExplosionAt = -Infinity;
        this.lastHitAt = -Infinity;
        this.lastBlastAt = -Infinity;
    }

    ensureContext() {
        if (!this.supported) {
            return null;
        }

        if (!this.audioContext) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContextClass();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = 0.22;
            this.masterGain.connect(this.audioContext.destination);
            this.noiseBuffer = this.buildNoiseBuffer(this.audioContext);
        }

        return this.audioContext;
    }

    buildNoiseBuffer(context) {
        const buffer = context.createBuffer(1, Math.floor(context.sampleRate * 0.5), context.sampleRate);
        const data = buffer.getChannelData(0);
        for (let index = 0; index < data.length; index += 1) {
            data[index] = (Math.random() * 2 - 1) * (1 - index / data.length);
        }
        return buffer;
    }

    getPlayableContext() {
        const context = this.ensureContext();
        if (!context || context.state !== "running" || !this.masterGain) {
            return null;
        }
        return context;
    }

    cleanupNodes(disconnectables, stopSource) {
        stopSource.onended = () => {
            disconnectables.forEach((node) => {
                try {
                    node.disconnect();
                } catch (error) {
                    // Ignore nodes that may already be disconnected.
                }
            });
        };
    }

    async activate() {
        const context = this.ensureContext();
        if (!context) {
            return false;
        }

        if (context.state === "suspended") {
            try {
                await context.resume();
            } catch (error) {
                return false;
            }
        }

        this.activated = context.state === "running";
        return this.activated;
    }

    async playSceneShift(theme) {
        const context = this.ensureContext();
        if (!context) {
            return;
        }

        if (!this.activated) {
            const unlocked = await this.activate();
            if (!unlocked) {
                return;
            }
        }

        const baseFrequency = this.notes[theme.sceneIndex % this.notes.length];
        const now = context.currentTime;
        const sweepGain = context.createGain();
        const bodyGain = context.createGain();
        const shimmerGain = context.createGain();
        const filter = context.createBiquadFilter();

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2200, now);
        filter.frequency.exponentialRampToValueAtTime(5200, now + 0.42);

        sweepGain.gain.setValueAtTime(0.0001, now);
        sweepGain.gain.exponentialRampToValueAtTime(0.045, now + 0.07);
        sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

        bodyGain.gain.setValueAtTime(0.0001, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.032, now + 0.1);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

        shimmerGain.gain.setValueAtTime(0.0001, now);
        shimmerGain.gain.exponentialRampToValueAtTime(0.02, now + 0.18);
        shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

        const sweepOscillator = context.createOscillator();
        sweepOscillator.type = "triangle";
        sweepOscillator.frequency.setValueAtTime(baseFrequency * 0.7, now);
        sweepOscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 1.38, now + 0.4);

        const bodyOscillator = context.createOscillator();
        bodyOscillator.type = "sine";
        bodyOscillator.frequency.setValueAtTime(baseFrequency, now);
        bodyOscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 1.08, now + 0.55);

        const shimmerOscillator = context.createOscillator();
        shimmerOscillator.type = "square";
        shimmerOscillator.frequency.setValueAtTime(baseFrequency * 2.02, now);
        shimmerOscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 1.44, now + 0.48);

        sweepOscillator.connect(sweepGain);
        bodyOscillator.connect(bodyGain);
        shimmerOscillator.connect(shimmerGain);

        sweepGain.connect(filter);
        bodyGain.connect(filter);
        shimmerGain.connect(filter);
        filter.connect(this.masterGain);

        sweepOscillator.start(now);
        bodyOscillator.start(now);
        shimmerOscillator.start(now);

        sweepOscillator.stop(now + 0.75);
        bodyOscillator.stop(now + 0.96);
        shimmerOscillator.stop(now + 0.7);

        bodyOscillator.onended = () => {
            sweepGain.disconnect();
            bodyGain.disconnect();
            shimmerGain.disconnect();
            filter.disconnect();
        };
    }

    playPlayerFire(planeStyle, powerTier = 0) {
        const context = this.getPlayableContext();
        if (!context) {
            return;
        }

        const now = context.currentTime;
        if (now - this.lastFireAt < 0.08) {
            return;
        }
        this.lastFireAt = now;

        const baseByHull = {
            skybolt: 960,
            phoenix: 760,
            wraith: 880,
        };
        const baseFrequency = (baseByHull[planeStyle.hull] || 860) * (1 + powerTier * 0.07);
        const pulseGain = context.createGain();
        const crackGain = context.createGain();
        const filter = context.createBiquadFilter();

        filter.type = "highpass";
        filter.frequency.setValueAtTime(380, now);
        filter.frequency.exponentialRampToValueAtTime(920, now + 0.08);

        pulseGain.gain.setValueAtTime(0.0001, now);
        pulseGain.gain.exponentialRampToValueAtTime(0.03, now + 0.012);
        pulseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

        crackGain.gain.setValueAtTime(0.0001, now);
        crackGain.gain.exponentialRampToValueAtTime(0.018, now + 0.008);
        crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

        const pulseOscillator = context.createOscillator();
        pulseOscillator.type = planeStyle.hull === "phoenix" ? "sawtooth" : "triangle";
        pulseOscillator.frequency.setValueAtTime(baseFrequency, now);
        pulseOscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 0.64, now + 0.1);

        const crackOscillator = context.createOscillator();
        crackOscillator.type = "square";
        crackOscillator.frequency.setValueAtTime(baseFrequency * 1.8, now);
        crackOscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 1.08, now + 0.045);

        pulseOscillator.connect(pulseGain);
        crackOscillator.connect(crackGain);
        pulseGain.connect(filter);
        crackGain.connect(filter);
        filter.connect(this.masterGain);

        pulseOscillator.start(now);
        crackOscillator.start(now);
        pulseOscillator.stop(now + 0.12);
        crackOscillator.stop(now + 0.07);

        this.cleanupNodes([pulseGain, crackGain, filter], pulseOscillator);
    }

    playExplosion(enemy) {
        const context = this.getPlayableContext();
        if (!context || !this.noiseBuffer) {
            return;
        }

        const now = context.currentTime;
        const minGap = enemy.kind === "boss" ? 0.12 : enemy.kind === "heavy" ? 0.06 : 0.04;
        if (enemy.kind !== "boss" && now - this.lastExplosionAt < minGap) {
            return;
        }
        this.lastExplosionAt = now;

        const strength = enemy.kind === "boss" ? 1.45 : enemy.kind === "heavy" ? 1 : enemy.kind === "striker" ? 0.8 : 0.62;
        const rumbleFrequency = enemy.kind === "boss" ? 74 : enemy.kind === "heavy" ? 96 : 132;
        const duration = enemy.kind === "boss" ? 0.78 : enemy.kind === "heavy" ? 0.42 : 0.28;

        const noiseSource = context.createBufferSource();
        noiseSource.buffer = this.noiseBuffer;

        const noiseGain = context.createGain();
        const rumbleGain = context.createGain();
        const sparkleGain = context.createGain();
        const noiseFilter = context.createBiquadFilter();
        const sparkleFilter = context.createBiquadFilter();

        noiseFilter.type = "lowpass";
        noiseFilter.frequency.setValueAtTime(2800, now);
        noiseFilter.frequency.exponentialRampToValueAtTime(320, now + duration);

        sparkleFilter.type = "bandpass";
        sparkleFilter.frequency.setValueAtTime(1100, now);
        sparkleFilter.frequency.exponentialRampToValueAtTime(760, now + duration * 0.9);

        noiseGain.gain.setValueAtTime(0.0001, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.05 * strength, now + 0.015);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        rumbleGain.gain.setValueAtTime(0.0001, now);
        rumbleGain.gain.exponentialRampToValueAtTime(0.028 * strength, now + 0.024);
        rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.08);

        sparkleGain.gain.setValueAtTime(0.0001, now);
        sparkleGain.gain.exponentialRampToValueAtTime(0.017 * strength, now + 0.01);
        sparkleGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.58);

        const rumbleOscillator = context.createOscillator();
        rumbleOscillator.type = enemy.kind === "boss" ? "sawtooth" : "triangle";
        rumbleOscillator.frequency.setValueAtTime(rumbleFrequency, now);
        rumbleOscillator.frequency.exponentialRampToValueAtTime(Math.max(38, rumbleFrequency * 0.44), now + duration);

        const sparkleOscillator = context.createOscillator();
        sparkleOscillator.type = "square";
        sparkleOscillator.frequency.setValueAtTime(rumbleFrequency * 6.2, now);
        sparkleOscillator.frequency.exponentialRampToValueAtTime(rumbleFrequency * 2.8, now + duration * 0.4);

        noiseSource.connect(noiseGain);
        noiseGain.connect(noiseFilter);
        noiseFilter.connect(this.masterGain);

        rumbleOscillator.connect(rumbleGain);
        rumbleGain.connect(this.masterGain);

        sparkleOscillator.connect(sparkleGain);
        sparkleGain.connect(sparkleFilter);
        sparkleFilter.connect(this.masterGain);

        noiseSource.start(now);
        rumbleOscillator.start(now);
        sparkleOscillator.start(now);

        noiseSource.stop(now + duration);
        rumbleOscillator.stop(now + duration + 0.08);
        sparkleOscillator.stop(now + duration * 0.62);

        this.cleanupNodes([noiseGain, rumbleGain, sparkleGain, noiseFilter, sparkleFilter], rumbleOscillator);
    }

    playPlayerHit(amount = 10) {
        const context = this.getPlayableContext();
        if (!context || !this.noiseBuffer) {
            return;
        }

        const now = context.currentTime;
        if (now - this.lastHitAt < 0.16) {
            return;
        }
        this.lastHitAt = now;

        const intensity = clamp(amount / 22, 0.45, 1.25);
        const alarmGain = context.createGain();
        const impactGain = context.createGain();
        const noiseGain = context.createGain();
        const alarmFilter = context.createBiquadFilter();
        const impactFilter = context.createBiquadFilter();
        const noiseFilter = context.createBiquadFilter();
        const alarmOscillator = context.createOscillator();
        const impactOscillator = context.createOscillator();
        const noiseSource = context.createBufferSource();

        noiseSource.buffer = this.noiseBuffer;

        alarmFilter.type = "bandpass";
        alarmFilter.frequency.setValueAtTime(1200, now);
        alarmFilter.frequency.exponentialRampToValueAtTime(760, now + 0.18);

        impactFilter.type = "lowpass";
        impactFilter.frequency.setValueAtTime(900, now);
        impactFilter.frequency.exponentialRampToValueAtTime(260, now + 0.22);

        noiseFilter.type = "highpass";
        noiseFilter.frequency.setValueAtTime(700, now);

        alarmGain.gain.setValueAtTime(0.0001, now);
        alarmGain.gain.exponentialRampToValueAtTime(0.024 * intensity, now + 0.01);
        alarmGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

        impactGain.gain.setValueAtTime(0.0001, now);
        impactGain.gain.exponentialRampToValueAtTime(0.03 * intensity, now + 0.008);
        impactGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        noiseGain.gain.setValueAtTime(0.0001, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.02 * intensity, now + 0.006);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

        alarmOscillator.type = "square";
        alarmOscillator.frequency.setValueAtTime(1320, now);
        alarmOscillator.frequency.exponentialRampToValueAtTime(860, now + 0.16);

        impactOscillator.type = "triangle";
        impactOscillator.frequency.setValueAtTime(180, now);
        impactOscillator.frequency.exponentialRampToValueAtTime(72, now + 0.2);

        alarmOscillator.connect(alarmGain);
        alarmGain.connect(alarmFilter);
        alarmFilter.connect(this.masterGain);

        impactOscillator.connect(impactGain);
        impactGain.connect(impactFilter);
        impactFilter.connect(this.masterGain);

        noiseSource.connect(noiseGain);
        noiseGain.connect(noiseFilter);
        noiseFilter.connect(this.masterGain);

        alarmOscillator.start(now);
        impactOscillator.start(now);
        noiseSource.start(now);

        alarmOscillator.stop(now + 0.18);
        impactOscillator.stop(now + 0.22);
        noiseSource.stop(now + 0.14);

        this.cleanupNodes(
            [alarmGain, impactGain, noiseGain, alarmFilter, impactFilter, noiseFilter],
            impactOscillator
        );
    }

    playBlast(planeStyle) {
        const context = this.getPlayableContext();
        if (!context || !this.noiseBuffer) {
            return;
        }

        const now = context.currentTime;
        if (now - this.lastBlastAt < 0.32) {
            return;
        }
        this.lastBlastAt = now;

        const baseByHull = {
            skybolt: 286,
            phoenix: 244,
            wraith: 318,
        };
        const baseFrequency = baseByHull[planeStyle?.hull] || 280;
        const swellGain = context.createGain();
        const ringGain = context.createGain();
        const airGain = context.createGain();
        const swellFilter = context.createBiquadFilter();
        const airFilter = context.createBiquadFilter();
        const swellOscillator = context.createOscillator();
        const ringOscillator = context.createOscillator();
        const airSource = context.createBufferSource();

        airSource.buffer = this.noiseBuffer;

        swellFilter.type = "lowpass";
        swellFilter.frequency.setValueAtTime(900, now);
        swellFilter.frequency.exponentialRampToValueAtTime(3200, now + 0.24);

        airFilter.type = "bandpass";
        airFilter.frequency.setValueAtTime(1400, now);
        airFilter.frequency.exponentialRampToValueAtTime(600, now + 0.52);

        swellGain.gain.setValueAtTime(0.0001, now);
        swellGain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
        swellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

        ringGain.gain.setValueAtTime(0.0001, now);
        ringGain.gain.exponentialRampToValueAtTime(0.03, now + 0.05);
        ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.54);

        airGain.gain.setValueAtTime(0.0001, now);
        airGain.gain.exponentialRampToValueAtTime(0.026, now + 0.028);
        airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

        swellOscillator.type = "sawtooth";
        swellOscillator.frequency.setValueAtTime(baseFrequency * 0.72, now);
        swellOscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 2.05, now + 0.26);
        swellOscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 1.22, now + 0.58);

        ringOscillator.type = "sine";
        ringOscillator.frequency.setValueAtTime(baseFrequency * 1.8, now);
        ringOscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 1.1, now + 0.5);

        swellOscillator.connect(swellGain);
        swellGain.connect(swellFilter);
        swellFilter.connect(this.masterGain);

        ringOscillator.connect(ringGain);
        ringGain.connect(this.masterGain);

        airSource.connect(airGain);
        airGain.connect(airFilter);
        airFilter.connect(this.masterGain);

        swellOscillator.start(now);
        ringOscillator.start(now);
        airSource.start(now);

        swellOscillator.stop(now + 0.64);
        ringOscillator.stop(now + 0.56);
        airSource.stop(now + 0.44);

        this.cleanupNodes([swellGain, ringGain, airGain, swellFilter, airFilter], swellOscillator);
    }
}

function getBlendedBattleScene(elapsed) {
    const duration = 18;
    const sceneCount = battleSceneThemes.length;
    const rawIndex = Math.floor(elapsed / duration);
    const fromTheme = battleSceneThemes[rawIndex % sceneCount];
    const toTheme = battleSceneThemes[(rawIndex + 1) % sceneCount];
    const blend = easeInOut((elapsed % duration) / duration);
    const sceneIndex = blend < 0.5 ? rawIndex % sceneCount : (rawIndex + 1) % sceneCount;

    return {
        name: blend < 0.5 ? fromTheme.name : toTheme.name,
        sceneIndex,
        blend,
        skyTop: mixColor(fromTheme.skyTop, toTheme.skyTop, blend),
        skyMid: mixColor(fromTheme.skyMid, toTheme.skyMid, blend),
        skyBottom: mixColor(fromTheme.skyBottom, toTheme.skyBottom, blend),
        glowLeft: mixColor(fromTheme.glowLeft, toTheme.glowLeft, blend),
        glowRight: mixColor(fromTheme.glowRight, toTheme.glowRight, blend),
        haze: mixColor(fromTheme.haze, toTheme.haze, blend),
        cloud: mixColor(fromTheme.cloud, toTheme.cloud, blend),
        streak: mixColor(fromTheme.streak, toTheme.streak, blend),
        grid: mixColor(fromTheme.grid, toTheme.grid, blend),
        ridge: mixColor(fromTheme.ridge, toTheme.ridge, blend),
        star: mixColor(fromTheme.star, toTheme.star, blend),
        accent: mixColor(fromTheme.accent, toTheme.accent, blend),
        label: mixColor(fromTheme.label, toTheme.label, blend),
        leftOrbX: lerp(fromTheme.leftOrbX, toTheme.leftOrbX, blend),
        leftOrbY: lerp(fromTheme.leftOrbY, toTheme.leftOrbY, blend),
        leftOrbR: lerp(fromTheme.leftOrbR, toTheme.leftOrbR, blend),
        rightOrbX: lerp(fromTheme.rightOrbX, toTheme.rightOrbX, blend),
        rightOrbY: lerp(fromTheme.rightOrbY, toTheme.rightOrbY, blend),
        rightOrbR: lerp(fromTheme.rightOrbR, toTheme.rightOrbR, blend),
    };
}

function drawSkyboltShip(ctx, planeStyle, enginePulse) {
    const { colors } = planeStyle;
    const exhaust = 10 + enginePulse * 8;

    ctx.lineJoin = "round";

    ctx.fillStyle = colors.engine;
    ctx.beginPath();
    ctx.moveTo(-8, 24);
    ctx.lineTo(-2, 24);
    ctx.lineTo(-5, 24 + exhaust);
    ctx.closePath();
    ctx.moveTo(8, 24);
    ctx.lineTo(2, 24);
    ctx.lineTo(5, 24 + exhaust);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.engineHot;
    ctx.beginPath();
    ctx.moveTo(-5.2, 24);
    ctx.lineTo(-2.6, 24);
    ctx.lineTo(-3.8, 24 + exhaust * 0.62);
    ctx.closePath();
    ctx.moveTo(5.2, 24);
    ctx.lineTo(2.6, 24);
    ctx.lineTo(3.8, 24 + exhaust * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.secondary;
    ctx.beginPath();
    ctx.moveTo(-11, -2);
    ctx.lineTo(-34, 12);
    ctx.lineTo(-13, 15);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.moveTo(11, -2);
    ctx.lineTo(34, 12);
    ctx.lineTo(13, 15);
    ctx.lineTo(4, 4);
    ctx.closePath();
    ctx.fill();

    const hull = ctx.createLinearGradient(0, -34, 0, 32);
    hull.addColorStop(0, colors.primary);
    hull.addColorStop(0.36, colors.secondary);
    hull.addColorStop(1, colors.accent);
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(18, -9);
    ctx.lineTo(24, 6);
    ctx.lineTo(11, 28);
    ctx.lineTo(4, 20);
    ctx.lineTo(0, 28);
    ctx.lineTo(-4, 20);
    ctx.lineTo(-11, 28);
    ctx.lineTo(-24, 6);
    ctx.lineTo(-18, -9);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.accent;
    ctx.beginPath();
    ctx.moveTo(-6, 18);
    ctx.lineTo(-15, 28);
    ctx.lineTo(-4, 24);
    ctx.closePath();
    ctx.moveTo(6, 18);
    ctx.lineTo(15, 28);
    ctx.lineTo(4, 24);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.68)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(0, 17);
    ctx.moveTo(-14, -2);
    ctx.lineTo(-6, 7);
    ctx.moveTo(14, -2);
    ctx.lineTo(6, 7);
    ctx.stroke();

    ctx.fillStyle = colors.canopy;
    ctx.beginPath();
    ctx.ellipse(0, -8, 6.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
}

function drawSunflareShip(ctx, planeStyle, enginePulse) {
    const { colors } = planeStyle;
    const exhaust = 14 + enginePulse * 10;

    ctx.lineJoin = "round";

    ctx.fillStyle = colors.engine;
    ctx.beginPath();
    ctx.moveTo(-10, 24);
    ctx.lineTo(-4, 24);
    ctx.lineTo(-7, 24 + exhaust * 0.76);
    ctx.closePath();
    ctx.moveTo(0, 22);
    ctx.lineTo(4, 24);
    ctx.lineTo(-4, 24);
    ctx.closePath();
    ctx.moveTo(10, 24);
    ctx.lineTo(4, 24);
    ctx.lineTo(7, 24 + exhaust * 0.76);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.engineHot;
    ctx.beginPath();
    ctx.moveTo(-6, 24);
    ctx.lineTo(-3, 24);
    ctx.lineTo(-4.5, 24 + exhaust * 0.46);
    ctx.closePath();
    ctx.moveTo(0, 24);
    ctx.lineTo(2.4, 24 + exhaust * 0.58);
    ctx.lineTo(-2.4, 24 + exhaust * 0.58);
    ctx.closePath();
    ctx.moveTo(6, 24);
    ctx.lineTo(3, 24);
    ctx.lineTo(4.5, 24 + exhaust * 0.46);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.secondary;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(-36, 8);
    ctx.lineTo(-18, 18);
    ctx.lineTo(-4, 8);
    ctx.closePath();
    ctx.moveTo(6, -4);
    ctx.lineTo(36, 8);
    ctx.lineTo(18, 18);
    ctx.lineTo(4, 8);
    ctx.closePath();
    ctx.fill();

    const hull = ctx.createLinearGradient(0, -34, 0, 34);
    hull.addColorStop(0, colors.primary);
    hull.addColorStop(0.45, colors.secondary);
    hull.addColorStop(1, colors.accent);
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(22, -10);
    ctx.lineTo(30, 8);
    ctx.lineTo(14, 28);
    ctx.lineTo(8, 20);
    ctx.lineTo(0, 30);
    ctx.lineTo(-8, 20);
    ctx.lineTo(-14, 28);
    ctx.lineTo(-30, 8);
    ctx.lineTo(-22, -10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.primary;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(7, -10);
    ctx.lineTo(0, -2);
    ctx.lineTo(-7, -10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.accent;
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.lineTo(-28, 10);
    ctx.lineTo(-13, 12);
    ctx.closePath();
    ctx.moveTo(18, 2);
    ctx.lineTo(28, 10);
    ctx.lineTo(13, 12);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255,244,210,0.76)";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 18);
    ctx.moveTo(-12, 4);
    ctx.lineTo(-4, 10);
    ctx.moveTo(12, 4);
    ctx.lineTo(4, 10);
    ctx.stroke();

    ctx.fillStyle = colors.canopy;
    ctx.beginPath();
    ctx.ellipse(0, -10, 6.3, 11.2, 0, 0, Math.PI * 2);
    ctx.fill();
}

function drawWraithShip(ctx, planeStyle, enginePulse) {
    const { colors } = planeStyle;
    const exhaust = 12 + enginePulse * 11;

    ctx.lineJoin = "round";

    ctx.fillStyle = colors.engine;
    ctx.beginPath();
    ctx.moveTo(-7, 24);
    ctx.lineTo(0, 24 + exhaust);
    ctx.lineTo(7, 24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.engineHot;
    ctx.beginPath();
    ctx.moveTo(-3.5, 24);
    ctx.lineTo(0, 24 + exhaust * 0.58);
    ctx.lineTo(3.5, 24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.secondary;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(-34, 16);
    ctx.lineTo(-10, 13);
    ctx.lineTo(-2, 4);
    ctx.closePath();
    ctx.moveTo(8, -4);
    ctx.lineTo(34, 16);
    ctx.lineTo(10, 13);
    ctx.lineTo(2, 4);
    ctx.closePath();
    ctx.fill();

    const hull = ctx.createLinearGradient(0, -36, 0, 32);
    hull.addColorStop(0, colors.primary);
    hull.addColorStop(0.42, colors.secondary);
    hull.addColorStop(1, colors.accent);
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.lineTo(14, -16);
    ctx.lineTo(22, 4);
    ctx.lineTo(10, 30);
    ctx.lineTo(0, 20);
    ctx.lineTo(-10, 30);
    ctx.lineTo(-22, 4);
    ctx.lineTo(-14, -16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = colors.accent;
    ctx.beginPath();
    ctx.moveTo(-5, -18);
    ctx.lineTo(-14, -9);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.moveTo(5, -18);
    ctx.lineTo(14, -9);
    ctx.lineTo(6, -6);
    ctx.closePath();
    ctx.moveTo(-6, 18);
    ctx.lineTo(-17, 28);
    ctx.lineTo(-4, 24);
    ctx.closePath();
    ctx.moveTo(6, 18);
    ctx.lineTo(17, 28);
    ctx.lineTo(4, 24);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(220,255,244,0.72)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(0, 15);
    ctx.moveTo(-11, -2);
    ctx.lineTo(-3, 8);
    ctx.moveTo(11, -2);
    ctx.lineTo(3, 8);
    ctx.stroke();

    ctx.fillStyle = colors.canopy;
    ctx.beginPath();
    ctx.ellipse(0, -12, 5.2, 12, 0, 0, Math.PI * 2);
    ctx.fill();
}

function drawPlayerShip(ctx, planeStyle, options = {}) {
    const scale = options.scale ?? 1;
    const enginePulse = clamp(options.enginePulse ?? 0.5, 0, 1);
    const showGlow = options.showGlow !== false;
    const { colors } = planeStyle;

    ctx.save();
    ctx.scale(scale, scale);

    if (showGlow) {
        const glow = ctx.createRadialGradient(0, 6, 2, 0, 10, 52);
        glow.addColorStop(0, colors.glow);
        glow.addColorStop(0.48, colors.trail);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 10, 50, 0, Math.PI * 2);
        ctx.fill();
    }

    if (planeStyle.hull === "phoenix") {
        drawSunflareShip(ctx, planeStyle, enginePulse);
    } else if (planeStyle.hull === "wraith") {
        drawWraithShip(ctx, planeStyle, enginePulse);
    } else {
        drawSkyboltShip(ctx, planeStyle, enginePulse);
    }

    ctx.restore();
}

function drawPlanePreview(canvas, planeStyle) {
    if (!canvas) {
        return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
        return;
    }

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    const background = ctx.createLinearGradient(0, 0, 0, height);
    background.addColorStop(0, "#07141d");
    background.addColorStop(1, "#0b2130");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    for (let x = 18; x < width; x += 42) {
        ctx.beginPath();
        ctx.moveTo(x, 10);
        ctx.lineTo(x, height - 10);
        ctx.stroke();
    }

    ctx.save();
    ctx.translate(width / 2, height * 0.56);
    drawPlayerShip(ctx, planeStyle, {
        scale: 0.82,
        enginePulse: 0.62,
        showGlow: true,
    });
    ctx.restore();
}

function renderPlaneOptions(selectedId = state.playerPlaneId) {
    if (!elements.planeOptions) {
        return;
    }

    const normalizedId = normalizePlaneId(selectedId);
    elements.planeOptions.innerHTML = "";

    Object.values(playerPlaneStyles).forEach((planeStyle) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `plane-card${planeStyle.id === normalizedId ? " is-active" : ""}`;
        button.dataset.planeId = planeStyle.id;
        button.setAttribute("aria-pressed", planeStyle.id === normalizedId ? "true" : "false");
        button.setAttribute("aria-label", `选择 ${planeStyle.name}`);
        button.style.setProperty("--plane-glow", planeStyle.card.glow);
        button.style.setProperty("--plane-panel", planeStyle.card.panel);
        button.style.setProperty("--plane-panel-2", planeStyle.card.panel2);
        button.style.setProperty("--plane-outline", planeStyle.card.border);
        button.style.setProperty("--plane-accent", planeStyle.card.accent);
        button.style.setProperty("--plane-badge", planeStyle.card.badge);
        button.innerHTML = `
            <div class="plane-card-head">
                <div class="plane-card-name">
                    <strong>${planeStyle.name}</strong>
                    <div class="plane-card-role">${planeStyle.role}</div>
                </div>
                <span class="plane-card-badge">性能一致</span>
            </div>
            <canvas class="plane-card-canvas" width="248" height="86" aria-hidden="true"></canvas>
            <p class="plane-card-desc">${planeStyle.description}</p>
            <div class="plane-card-meta">
                <span>${planeStyle.tagline}</span>
                <span>可随时切换</span>
            </div>
        `;

        button.addEventListener("click", () => setPlayerPlaneId(planeStyle.id));
        elements.planeOptions.appendChild(button);
        drawPlanePreview(button.querySelector(".plane-card-canvas"), planeStyle);
    });
}

function setStatus(message, tone = "default") {
    elements.statusText.textContent = message;
    elements.statusText.className = "hint-chip";
    if (tone !== "default") {
        elements.statusText.classList.add(tone);
    }
}

function setNetworkStatus(message, online = state.online) {
    state.online = online;
    elements.networkStatus.textContent = message;
}

function renderTextList(target, items) {
    target.innerHTML = "";
    items.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        target.appendChild(li);
    });
}

function renderLeaderboard(entries) {
    state.leaderboard = entries;
    elements.leaderboardList.innerHTML = "";

    if (!entries || !entries.length) {
        const item = document.createElement("li");
        item.className = "leaderboard-item";
        item.innerHTML = `
            <div class="leaderboard-rank">-</div>
            <div>
                <div class="leaderboard-player">暂无战绩</div>
                <div class="leaderboard-meta">完成第一局游戏后，成绩会显示在这里。</div>
            </div>
            <div class="leaderboard-score">0</div>
        `;
        elements.leaderboardList.appendChild(item);
        return;
    }

    entries.forEach((entry) => {
        const item = document.createElement("li");
        item.className = "leaderboard-item";
        item.innerHTML = `
            <div class="leaderboard-rank">#${entry.rank}</div>
            <div>
                <div class="leaderboard-player">${entry.playerName}</div>
                <div class="leaderboard-meta">击毁 ${entry.enemiesDefeated} 架，存活 ${Number(entry.survivalSeconds).toFixed(1)} 秒</div>
            </div>
            <div class="leaderboard-score">${entry.score}</div>
        `;
        elements.leaderboardList.appendChild(item);
    });
}

function updateHud(snapshot) {
    elements.scoreValue.textContent = snapshot.score;
    elements.killsValue.textContent = snapshot.kills;
    elements.comboValue.textContent = `x${snapshot.combo}`;
    elements.levelValue.textContent = snapshot.level;
    elements.hpText.textContent = `${Math.round(snapshot.hp)}%`;
    elements.energyText.textContent = `${Math.round(snapshot.energy)}%`;
    elements.hpFill.style.width = `${snapshot.hp}%`;
    elements.energyFill.style.width = `${snapshot.energy}%`;
    elements.survivalValue.textContent = formatSeconds(snapshot.survivalSeconds);
    elements.pauseButton.textContent = snapshot.paused ? "继续" : "暂停";
    elements.specialButton.disabled = !snapshot.canBlast;
}

function setPlayerPlaneId(planeId, options = {}) {
    const { announce = true } = options;
    const nextPlaneId = normalizePlaneId(planeId);
    state.playerPlaneId = nextPlaneId;
    localStorage.setItem("plane-battle.plane", nextPlaneId);
    renderPlaneOptions(nextPlaneId);
    game.setPlayerStyle(nextPlaneId);

    if (announce) {
        setStatus(`已切换战机：${getPlayerPlaneStyle(nextPlaneId).name}。`, "success");
    }
}

async function requestJson(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) {
        throw new Error(`请求失败: ${url}`);
    }
    return response.json();
}

async function requestConfig() {
    return requestJson("/api/config");
}

async function requestScores() {
    return requestJson("/api/scores");
}

async function createSession(playerName) {
    const body = new URLSearchParams({ playerName });
    return requestJson("/api/sessions", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        },
        body: body.toString(),
    });
}

async function submitScore(result) {
    const body = new URLSearchParams({
        sessionId: state.sessionId,
        playerName: state.playerName,
        score: String(result.score),
        survivalSeconds: result.survivalSeconds.toFixed(1),
        enemiesDefeated: String(result.kills),
    });

    return requestJson("/api/scores", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        },
        body: body.toString(),
    });
}

async function clearLegacyCache() {
    if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((registration) => registration.unregister()));
    }

    if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
    }
}

class PlaneBattleGame {
    constructor(canvas, hooks) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.hooks = hooks;
        this.mobile = window.matchMedia("(max-width: 640px)").matches;
        this.pointer = { active: false, x: 0, y: 0 };
        this.keys = new Set();
        this.width = 360;
        this.height = 640;
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.lastTime = 0;
        this.frameHandle = 0;
        this.running = false;
        this.scene = "idle";
        this.selectedPlaneId = normalizePlaneId(state.playerPlaneId);
        this.player = null;
        this.activeTheme = getBlendedBattleScene(0);
        this.activeBattleSceneName = this.activeTheme.name;
        this.stars = [];
        this.atmosphereClouds = [];
        this.speedLanes = [];
        this.bindEvents();
        this.reset();
        this.resize();
        this.draw();
    }

    bindEvents() {
        window.addEventListener("resize", () => this.resize());

        this.canvas.addEventListener("pointerdown", (event) => {
            this.pointer.active = true;
            this.updatePointer(event.clientX, event.clientY);
        });

        window.addEventListener("pointermove", (event) => {
            if (!this.pointer.active) {
                return;
            }
            this.updatePointer(event.clientX, event.clientY);
        });

        window.addEventListener("pointerup", () => {
            this.pointer.active = false;
        });

        this.canvas.addEventListener("touchstart", (event) => {
            const touch = event.touches[0];
            if (!touch) {
                return;
            }
            this.pointer.active = true;
            this.updatePointer(touch.clientX, touch.clientY);
            event.preventDefault();
        }, { passive: false });

        this.canvas.addEventListener("touchmove", (event) => {
            const touch = event.touches[0];
            if (!touch) {
                return;
            }
            this.pointer.active = true;
            this.updatePointer(touch.clientX, touch.clientY);
            event.preventDefault();
        }, { passive: false });

        window.addEventListener("touchend", () => {
            this.pointer.active = false;
        }, { passive: true });

        window.addEventListener("keydown", (event) => {
            if (document.activeElement === elements.playerName) {
                return;
            }

            const key = event.key.toLowerCase();
            if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d", " "].includes(key)) {
                event.preventDefault();
            }

            this.keys.add(key);
            if (key === " " || key === "spacebar") {
                this.activateBlast();
            }
        });

        window.addEventListener("keyup", (event) => {
            this.keys.delete(event.key.toLowerCase());
        });
    }

    updatePointer(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = clamp(clientX - rect.left, 20, rect.width - 20);
        this.pointer.y = clamp(clientY - rect.top, 20, rect.height - 20);
    }

    resize() {
        const rect = this.canvas.getBoundingClientRect();
        this.width = Math.max(320, Math.round(rect.width || 360));
        this.height = Math.max(420, Math.round(rect.height || 640));
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.round(this.width * this.dpr);
        this.canvas.height = Math.round(this.height * this.dpr);
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.buildStars();
        this.buildAtmosphere();
        if (this.player) {
            this.player.x = clamp(this.player.x, 28, this.width - 28);
            this.player.y = clamp(this.player.y, 40, this.height - 32);
        }
        this.draw();
    }

    buildStars() {
        const count = this.mobile ? 32 : 52;
        if (this.stars.length === count) {
            return;
        }
        this.stars = Array.from({ length: count }, () => ({
            x: random(0, this.width),
            y: random(0, this.height),
            size: random(1, 2.2),
            speed: random(20, 90),
            alpha: random(0.2, 0.85),
            twinkle: random(0.8, 2.4),
            drift: random(0.8, 1.8),
        }));
    }

    buildAtmosphere() {
        const cloudCount = this.mobile ? 4 : 7;
        const laneCount = this.mobile ? 10 : 18;

        this.atmosphereClouds = Array.from({ length: cloudCount }, () => ({
            x: random(this.width * 0.08, this.width * 0.92),
            y: random(-40, this.height + 40),
            width: random(this.width * 0.22, this.width * 0.5),
            height: random(28, 68),
            speed: random(8, 20),
            drift: random(-4, 4),
            alpha: random(0.08, 0.22),
            phase: random(0, Math.PI * 2),
            depth: random(0.7, 1.2),
        }));

        this.speedLanes = Array.from({ length: laneCount }, () => ({
            x: random(0, this.width),
            y: random(-this.height, this.height),
            length: random(28, 96),
            speed: random(180, 320),
            width: random(1, 2.6),
            alpha: random(0.04, 0.14),
        }));
    }

    createPlayer() {
        return {
            x: this.width / 2,
            y: this.height * 0.82,
            width: 34,
            height: 56,
            speed: this.mobile ? 360 : 400,
            hp: 100,
            energy: 0,
            fireCooldown: 0,
            invincible: 0,
            style: getPlayerPlaneStyle(this.selectedPlaneId),
        };
    }

    reset() {
        this.running = false;
        this.scene = "idle";
        this.player = this.createPlayer();
        this.score = 0;
        this.kills = 0;
        this.combo = 1;
        this.comboTimer = 0;
        this.level = 1;
        this.elapsed = 0;
        this.spawnTimer = 0.6;
        this.nextBossAt = 18;
        this.bullets = [];
        this.enemyBullets = [];
        this.enemies = [];
        this.pickups = [];
        this.particles = [];
        this.flash = 0;
        this.shotsFired = 0;
        this.shotsHit = 0;
        this.activeTheme = getBlendedBattleScene(this.elapsed);
        this.activeBattleSceneName = this.activeTheme.name;
        this.buildAtmosphere();
        this.pushHud();
    }

    start() {
        cancelAnimationFrame(this.frameHandle);
        this.reset();
        this.running = true;
        this.scene = "running";
        this.lastTime = performance.now();
        this.frameHandle = requestAnimationFrame((time) => this.frame(time));
        this.hooks.onStatus(`${this.player.style.name} 已出击，拖动战机或使用方向键移动。`, "success");
        this.draw();
    }

    setPlayerStyle(planeId) {
        this.selectedPlaneId = normalizePlaneId(planeId);
        if (this.player) {
            this.player.style = getPlayerPlaneStyle(this.selectedPlaneId);
        }
        this.draw();
    }

    togglePause() {
        if (this.scene !== "running" && this.scene !== "paused") {
            return;
        }
        this.scene = this.scene === "running" ? "paused" : "running";
        if (this.scene === "running") {
            this.lastTime = performance.now();
            this.frameHandle = requestAnimationFrame((time) => this.frame(time));
        } else {
            cancelAnimationFrame(this.frameHandle);
            this.draw();
        }
        this.pushHud();
    }

    activateBlast() {
        if (this.scene !== "running" || this.player.energy < 100) {
            return false;
        }

        const blastColor = this.player.style?.shots?.color || "#9af8ff";
        const playerStyle = this.player.style || getPlayerPlaneStyle(this.selectedPlaneId);
        this.player.energy = 0;
        const removedBullets = this.enemyBullets.length;
        this.enemyBullets = [];

        const survivors = [];
        this.enemies.forEach((enemy) => {
            enemy.hp -= enemy.kind === "boss" ? 48 : 999;
            if (enemy.hp <= 0) {
                this.destroyEnemy(enemy, true);
            } else {
                survivors.push(enemy);
            }
        });
        this.enemies = survivors;

        this.score += removedBullets * 4;
        this.flash = 0.2;
        this.spawnBurst(this.player.x, this.player.y - 30, 18, blastColor, 2.5);
        this.hooks.onBlast?.(playerStyle);
        this.hooks.onStatus("技能已释放，敌方弹幕已清除。", "success");
        this.pushHud();
        this.draw();
        return true;
    }

    frame(time) {
        const dt = Math.min((time - this.lastTime) / 1000, 0.033);
        this.lastTime = time;

        if (this.scene !== "running") {
            this.draw();
            return;
        }

        this.update(dt);
        this.draw();
        this.frameHandle = requestAnimationFrame((next) => this.frame(next));
    }

    update(dt) {
        this.elapsed += dt;
        this.level = 1 + Math.floor(this.elapsed / 18) + Math.floor(this.kills / 15);
        this.flash = Math.max(0, this.flash - dt);
        this.comboTimer = Math.max(0, this.comboTimer - dt);
        if (this.comboTimer <= 0) {
            this.combo = 1;
        }
        this.player.invincible = Math.max(0, this.player.invincible - dt);
        this.activeTheme = getBlendedBattleScene(this.elapsed);
        if (this.activeTheme.name !== this.activeBattleSceneName) {
            this.activeBattleSceneName = this.activeTheme.name;
            this.hooks.onSceneShift?.(this.activeTheme);
        }

        this.updateStars(dt);
        this.updateAtmosphere(dt);
        this.updatePlayer(dt);
        this.updateBullets(dt);
        this.updateEnemies(dt);
        this.updatePickups(dt);
        this.updateParticles(dt);
        this.checkCollisions();
        this.spawnEnemies(dt);
        this.pushHud();
    }

    updateStars(dt) {
        this.stars.forEach((star) => {
            star.y += star.speed * star.drift * dt;
            if (star.y > this.height + 6) {
                star.y = -6;
                star.x = random(0, this.width);
            }
        });
    }

    updateAtmosphere(dt) {
        this.atmosphereClouds.forEach((cloud) => {
            cloud.phase += dt * 0.8;
            cloud.y += cloud.speed * cloud.depth * dt;
            cloud.x += Math.sin(cloud.phase) * cloud.drift * dt;

            if (cloud.y > this.height + cloud.height + 40) {
                cloud.y = -cloud.height - 30;
                cloud.x = random(this.width * 0.06, this.width * 0.94);
                cloud.width = random(this.width * 0.22, this.width * 0.5);
                cloud.height = random(28, 68);
            }
        });

        this.speedLanes.forEach((lane) => {
            lane.y += lane.speed * dt;
            if (lane.y > this.height + lane.length) {
                lane.y = -lane.length - random(0, this.height * 0.55);
                lane.x = random(0, this.width);
                lane.length = random(28, 96);
                lane.speed = random(180, 320);
            }
        });
    }

    updatePlayer(dt) {
        let moveX = 0;
        let moveY = 0;

        if (this.keys.has("arrowleft") || this.keys.has("a")) moveX -= 1;
        if (this.keys.has("arrowright") || this.keys.has("d")) moveX += 1;
        if (this.keys.has("arrowup") || this.keys.has("w")) moveY -= 1;
        if (this.keys.has("arrowdown") || this.keys.has("s")) moveY += 1;

        if (moveX !== 0 || moveY !== 0) {
            const length = Math.hypot(moveX, moveY) || 1;
            this.player.x += (moveX / length) * this.player.speed * dt;
            this.player.y += (moveY / length) * this.player.speed * dt;
        }

        if (this.pointer.active) {
            this.player.x += (this.pointer.x - this.player.x) * Math.min(1, dt * 14);
            this.player.y += (this.pointer.y - this.player.y) * Math.min(1, dt * 14);
        }

        this.player.x = clamp(this.player.x, 28, this.width - 28);
        this.player.y = clamp(this.player.y, 42, this.height - 36);

        this.player.fireCooldown -= dt;
        if (this.player.fireCooldown <= 0) {
            this.firePlayerBullets();
            this.player.fireCooldown = Math.max(0.09, 0.21 - this.level * 0.008);
        }
    }

    firePlayerBullets() {
        const powerTier = this.level >= 6 ? 2 : this.level >= 3 ? 1 : 0;
        const offsets = powerTier === 2 ? [-12, 0, 12] : powerTier === 1 ? [-8, 8] : [0];
        const baseY = this.player.y - 26;
        const planeStyle = this.player.style || getPlayerPlaneStyle(this.selectedPlaneId);

        offsets.forEach((offset) => {
            this.bullets.push({
                x: this.player.x + offset,
                y: baseY,
                vy: -560,
                radius: 4,
                damage: powerTier === 2 ? 18 : 14,
                width: planeStyle.shots.width,
                height: planeStyle.shots.height,
                color: planeStyle.shots.color,
                coreColor: planeStyle.shots.core,
                glowColor: planeStyle.colors.glow,
            });
            this.shotsFired += 1;
        });

        this.hooks.onPlayerFire?.(planeStyle, powerTier);
    }

    spawnEnemies(dt) {
        this.spawnTimer -= dt;
        if (this.spawnTimer > 0) {
            return;
        }

        if (this.kills >= this.nextBossAt && !this.enemies.some((enemy) => enemy.kind === "boss")) {
            this.spawnBoss();
            this.nextBossAt += 22;
            this.spawnTimer = 2.8;
            return;
        }

        const roll = Math.random();
        if (roll < 0.58) {
            this.spawnScout();
        } else if (roll < 0.86) {
            this.spawnStriker();
        } else {
            this.spawnHeavy();
        }

        this.spawnTimer = random(
            Math.max(0.22, 0.8 - this.level * 0.03),
            Math.max(0.32, 1.05 - this.level * 0.025)
        );
    }

    spawnScout() {
        const visual = getEnemyVisualStyle("scout");
        this.enemies.push({
            kind: "scout",
            x: random(28, this.width - 28),
            y: -36,
            width: 28,
            height: 38,
            speed: random(150, 220) + this.level * 4,
            hp: 18 + this.level * 2,
            maxHp: 18 + this.level * 2,
            score: 22,
            phase: random(0, Math.PI * 2),
            sway: random(1.1, 2),
            fireCooldown: random(1.6, 2.6),
            fireChance: 0.16,
            color: visual.primary,
            dropChance: 0.14,
        });
    }

    spawnStriker() {
        const visual = getEnemyVisualStyle("striker");
        this.enemies.push({
            kind: "striker",
            x: random(34, this.width - 34),
            y: -44,
            width: 38,
            height: 44,
            speed: random(110, 160) + this.level * 3,
            hp: 34 + this.level * 4,
            maxHp: 34 + this.level * 4,
            score: 42,
            phase: random(0, Math.PI * 2),
            sway: random(1.3, 2.4),
            fireCooldown: random(1.2, 2.2),
            fireChance: 0.42,
            color: visual.primary,
            dropChance: 0.18,
        });
    }

    spawnHeavy() {
        const visual = getEnemyVisualStyle("heavy");
        this.enemies.push({
            kind: "heavy",
            x: random(44, this.width - 44),
            y: -52,
            width: 48,
            height: 54,
            speed: random(84, 124) + this.level * 2,
            hp: 62 + this.level * 8,
            maxHp: 62 + this.level * 8,
            score: 78,
            phase: random(0, Math.PI * 2),
            sway: random(0.8, 1.4),
            fireCooldown: random(0.9, 1.7),
            fireChance: 0.72,
            color: visual.primary,
            dropChance: 0.26,
        });
    }

    spawnBoss() {
        const visual = getEnemyVisualStyle("boss");
        this.enemies.push({
            kind: "boss",
            x: this.width / 2,
            y: -90,
            width: 116,
            height: 84,
            speed: 58,
            hp: 260 + this.level * 32,
            maxHp: 260 + this.level * 32,
            score: 400,
            phase: 0,
            sway: 0.8,
            settleY: 110,
            fireCooldown: 0.9,
            fireChance: 1,
            color: visual.primary,
            dropChance: 1,
        });
        this.hooks.onStatus("首领已出现，注意躲避扇形弹幕。", "warn");
    }

    updateBullets(dt) {
        this.bullets = this.bullets.filter((bullet) => {
            bullet.y += bullet.vy * dt;
            return bullet.y > -20;
        });

        this.enemyBullets = this.enemyBullets.filter((bullet) => {
            bullet.x += bullet.vx * dt;
            bullet.y += bullet.vy * dt;
            return bullet.y < this.height + 30 && bullet.x > -30 && bullet.x < this.width + 30;
        });
    }

    updateEnemies(dt) {
        const nextEnemies = [];

        this.enemies.forEach((enemy) => {
            enemy.phase += dt * enemy.sway;
            enemy.x += Math.sin(enemy.phase) * enemy.sway * 28 * dt;

            if (enemy.kind === "boss") {
                if (enemy.y < enemy.settleY) {
                    enemy.y += enemy.speed * dt;
                }
            } else {
                enemy.y += enemy.speed * dt;
            }

            enemy.fireCooldown -= dt;
            if (enemy.fireCooldown <= 0 && Math.random() < enemy.fireChance) {
                this.fireEnemyBullet(enemy);
                enemy.fireCooldown = enemy.kind === "boss"
                    ? random(0.7, 1.1)
                    : enemy.kind === "heavy"
                        ? random(1.0, 1.6)
                        : random(1.3, 2.2);
            }

            if (enemy.y <= this.height + 70) {
                nextEnemies.push(enemy);
            }
        });

        this.enemies = nextEnemies;
    }

    fireEnemyBullet(enemy) {
        const visual = getEnemyVisualStyle(enemy.kind);
        if (enemy.kind === "boss") {
            [-0.58, -0.28, 0, 0.28, 0.58].forEach((spread) => {
                this.enemyBullets.push({
                    x: enemy.x + spread * 28,
                    y: enemy.y + enemy.height * 0.35,
                    vx: spread * 120,
                    vy: 220,
                    radius: 5,
                    damage: 12,
                    color: visual.bullet,
                    coreColor: visual.core,
                    glowColor: visual.glow,
                });
            });
            return;
        }

        const dx = this.player.x - enemy.x;
        const dy = this.player.y - enemy.y;
        const length = Math.hypot(dx, dy) || 1;
        const speed = enemy.kind === "heavy" ? 250 : 210;
        this.enemyBullets.push({
            x: enemy.x,
            y: enemy.y + enemy.height * 0.38,
            vx: (dx / length) * speed,
            vy: (dy / length) * speed,
            radius: enemy.kind === "heavy" ? 5 : 4,
            damage: enemy.kind === "heavy" ? 15 : 10,
            color: visual.bullet,
            coreColor: visual.core,
            glowColor: visual.glow,
        });
    }

    updatePickups(dt) {
        this.pickups = this.pickups.filter((pickup) => {
            pickup.y += pickup.speed * dt;
            pickup.rotation += dt * 4;
            return pickup.y < this.height + 30;
        });
    }

    updateParticles(dt) {
        this.particles = this.particles.filter((particle) => {
            particle.x += particle.vx * dt;
            particle.y += particle.vy * dt;
            particle.life -= dt;
            particle.alpha = Math.max(0, particle.life / particle.maxLife);
            return particle.life > 0;
        });
    }

    checkCollisions() {
        const aliveEnemies = [...this.enemies];
        const aliveBullets = [];

        this.bullets.forEach((bullet) => {
            let hit = false;
            for (let index = 0; index < aliveEnemies.length; index += 1) {
                const enemy = aliveEnemies[index];
                const enemyRadius = Math.max(enemy.width, enemy.height) * 0.32;
                if (distanceSquared(bullet.x, bullet.y, enemy.x, enemy.y) <= (bullet.radius + enemyRadius) ** 2) {
                    enemy.hp -= bullet.damage;
                    this.shotsHit += 1;
                    hit = true;
                    if (enemy.hp <= 0) {
                        aliveEnemies.splice(index, 1);
                        this.destroyEnemy(enemy, false);
                    }
                    break;
                }
            }

            if (!hit) {
                aliveBullets.push(bullet);
            }
        });

        this.bullets = aliveBullets;
        this.enemies = aliveEnemies;

        this.enemyBullets = this.enemyBullets.filter((bullet) => {
            const collided = distanceSquared(bullet.x, bullet.y, this.player.x, this.player.y) <= (bullet.radius + 16) ** 2;
            if (collided) {
                this.damagePlayer(bullet.damage);
            }
            return !collided;
        });

        this.enemies = this.enemies.filter((enemy) => {
            const collided = distanceSquared(enemy.x, enemy.y, this.player.x, this.player.y) <= ((enemy.width * 0.34) + 16) ** 2;
            if (collided) {
                this.damagePlayer(enemy.kind === "boss" ? 30 : 20);
                this.destroyEnemy(enemy, true);
            }
            return !collided;
        });

        this.pickups = this.pickups.filter((pickup) => {
            const collected = distanceSquared(pickup.x, pickup.y, this.player.x, this.player.y) <= 24 ** 2;
            if (collected) {
                if (pickup.kind === "energy") {
                    this.player.energy = clamp(this.player.energy + 28, 0, 100);
                    this.hooks.onStatus("技能能量已补充。", "success");
                } else {
                    this.player.hp = clamp(this.player.hp + 18, 0, 100);
                    this.hooks.onStatus("战机已修复部分生命值。", "success");
                }
                this.spawnBurst(pickup.x, pickup.y, 10, pickup.color, 1.3);
            }
            return !collected;
        });
    }

    destroyEnemy(enemy, silent) {
        this.kills += 1;
        this.combo = Math.min(this.combo + 1, 9);
        this.comboTimer = 2.1;
        const multiplier = 1 + (this.combo - 1) * 0.12;
        this.score += Math.round(enemy.score * multiplier);
        this.player.energy = clamp(this.player.energy + (enemy.kind === "boss" ? 100 : enemy.kind === "heavy" ? 18 : 10), 0, 100);
        this.spawnBurst(enemy.x, enemy.y, enemy.kind === "boss" ? 20 : 12, enemy.color, enemy.kind === "boss" ? 2.8 : 1.8);
        this.hooks.onExplosion?.(enemy);

        if (enemy.kind === "boss") {
            this.player.hp = clamp(this.player.hp + 22, 0, 100);
            this.hooks.onStatus("首领已击落，战机状态恢复。", "success");
        }

        if (Math.random() < enemy.dropChance) {
            const kind = Math.random() < 0.72 ? "energy" : "repair";
            this.pickups.push({
                kind,
                x: enemy.x,
                y: enemy.y,
                speed: 110,
                rotation: 0,
                color: kind === "energy" ? "#9af8ff" : "#ffd683",
            });
        }

        if (!silent && enemy.kind !== "boss" && this.kills % 12 === 0) {
            this.hooks.onStatus("敌方火力升级，请注意躲避。", "warn");
        }
    }

    damagePlayer(amount) {
        if (this.player.invincible > 0) {
            return;
        }

        this.player.hp = clamp(this.player.hp - amount, 0, 100);
        this.player.invincible = 0.55;
        this.flash = 0.12;
        this.spawnBurst(this.player.x, this.player.y, 12, "#ff9988", 1.5);
        this.hooks.onPlayerHit?.(amount);

        if (this.player.hp <= 0) {
            this.endGame();
        }
    }

    endGame() {
        cancelAnimationFrame(this.frameHandle);
        this.running = false;
        this.scene = "over";
        this.pushHud();
        this.draw();
        this.hooks.onGameOver({
            score: this.score,
            kills: this.kills,
            survivalSeconds: this.elapsed,
            accuracy: this.shotsFired ? this.shotsHit / this.shotsFired : 0,
        });
    }

    spawnBurst(x, y, count, color, force) {
        const limit = this.mobile ? 60 : 90;
        if (this.particles.length > limit) {
            this.particles.splice(0, this.particles.length - limit);
        }

        for (let index = 0; index < count; index += 1) {
            const angle = random(0, Math.PI * 2);
            const speed = random(40, 120) * force;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: random(0.2, 0.55),
                maxLife: 0.55,
                alpha: 1,
                size: random(1.4, 3.4),
                color,
            });
        }
    }

    pushHud() {
        this.hooks.onHud({
            score: this.score,
            kills: this.kills,
            combo: this.combo,
            level: this.level,
            hp: this.player.hp,
            energy: this.player.energy,
            survivalSeconds: this.elapsed,
            canBlast: this.scene === "running" && this.player.energy >= 100,
            paused: this.scene === "paused",
        });
    }

    drawBackground(ctx) {
        const theme = this.activeTheme || getBlendedBattleScene(this.elapsed);
        const background = ctx.createLinearGradient(0, 0, 0, this.height);
        background.addColorStop(0, colorToRgba(theme.skyTop));
        background.addColorStop(0.48, colorToRgba(theme.skyMid));
        background.addColorStop(1, colorToRgba(theme.skyBottom));
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, this.width, this.height);

        this.drawBackdropGlow(
            ctx,
            this.width * theme.leftOrbX,
            this.height * theme.leftOrbY,
            theme.leftOrbR,
            theme.glowLeft
        );
        this.drawBackdropGlow(
            ctx,
            this.width * theme.rightOrbX,
            this.height * theme.rightOrbY,
            theme.rightOrbR,
            theme.glowRight
        );

        const haze = ctx.createLinearGradient(0, this.height * 0.32, 0, this.height);
        haze.addColorStop(0, "rgba(255,255,255,0)");
        haze.addColorStop(1, colorToRgba(theme.haze));
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, this.width, this.height);

        this.drawSpeedLanes(ctx, theme);
        this.drawAtmosphereClouds(ctx, theme);

        ctx.strokeStyle = colorToRgba(theme.grid, 0.9);
        ctx.lineWidth = 1;
        for (let y = this.height * 0.18; y < this.height; y += 54) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.width, y);
            ctx.stroke();
        }

        ctx.fillStyle = colorToRgba(theme.ridge, 0.92);
        ctx.beginPath();
        ctx.moveTo(0, this.height);
        ctx.lineTo(0, this.height * 0.82);
        ctx.quadraticCurveTo(this.width * 0.2, this.height * 0.74, this.width * 0.36, this.height * 0.8);
        ctx.quadraticCurveTo(this.width * 0.52, this.height * 0.86, this.width * 0.68, this.height * 0.78);
        ctx.quadraticCurveTo(this.width * 0.84, this.height * 0.7, this.width, this.height * 0.81);
        ctx.lineTo(this.width, this.height);
        ctx.closePath();
        ctx.fill();

        const horizonGlow = ctx.createLinearGradient(0, this.height * 0.7, 0, this.height);
        horizonGlow.addColorStop(0, colorToRgba(theme.accent, 0));
        horizonGlow.addColorStop(1, colorToRgba(theme.accent, 0.14));
        ctx.fillStyle = horizonGlow;
        ctx.fillRect(0, this.height * 0.68, this.width, this.height * 0.32);

        this.drawSceneBadge(ctx, theme);
        return theme;
    }

    drawBackdropGlow(ctx, x, y, radius, color) {
        const glow = ctx.createRadialGradient(x, y, radius * 0.1, x, y, radius);
        glow.addColorStop(0, colorToRgba(color, 1.15));
        glow.addColorStop(0.58, colorToRgba(color, 0.48));
        glow.addColorStop(1, colorToRgba(color, 0));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    drawAtmosphereClouds(ctx, theme) {
        this.atmosphereClouds.forEach((cloud) => {
            const cloudColor = colorToRgba(theme.cloud, cloud.alpha);
            ctx.save();
            ctx.translate(cloud.x, cloud.y);
            ctx.fillStyle = cloudColor;
            ctx.beginPath();
            ctx.ellipse(0, 0, cloud.width * 0.34, cloud.height * 0.36, 0, 0, Math.PI * 2);
            ctx.ellipse(-cloud.width * 0.2, 8, cloud.width * 0.24, cloud.height * 0.28, 0, 0, Math.PI * 2);
            ctx.ellipse(cloud.width * 0.18, 10, cloud.width * 0.26, cloud.height * 0.3, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    drawSpeedLanes(ctx, theme) {
        this.speedLanes.forEach((lane) => {
            const gradient = ctx.createLinearGradient(lane.x, lane.y, lane.x, lane.y + lane.length);
            gradient.addColorStop(0, colorToRgba(theme.streak, 0));
            gradient.addColorStop(1, colorToRgba(theme.streak, lane.alpha));
            ctx.strokeStyle = gradient;
            ctx.lineWidth = lane.width;
            ctx.beginPath();
            ctx.moveTo(lane.x, lane.y);
            ctx.lineTo(lane.x, lane.y + lane.length);
            ctx.stroke();
        });
    }

    drawSceneBadge(ctx, theme) {
        const chipWidth = 108;
        const chipHeight = 34;
        const x = this.width - chipWidth - 14;
        const y = 14;
        const radius = 14;

        ctx.save();

        ctx.fillStyle = "rgba(3, 10, 18, 0.34)";
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + chipWidth - radius, y);
        ctx.quadraticCurveTo(x + chipWidth, y, x + chipWidth, y + radius);
        ctx.lineTo(x + chipWidth, y + chipHeight - radius);
        ctx.quadraticCurveTo(x + chipWidth, y + chipHeight, x + chipWidth - radius, y + chipHeight);
        ctx.lineTo(x + radius, y + chipHeight);
        ctx.quadraticCurveTo(x, y + chipHeight, x, y + chipHeight - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.fill();

        ctx.strokeStyle = colorToRgba(theme.accent, 0.65);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + chipWidth - radius, y);
        ctx.quadraticCurveTo(x + chipWidth, y, x + chipWidth, y + radius);
        ctx.lineTo(x + chipWidth, y + chipHeight - radius);
        ctx.quadraticCurveTo(x + chipWidth, y + chipHeight, x + chipWidth - radius, y + chipHeight);
        ctx.lineTo(x + radius, y + chipHeight);
        ctx.quadraticCurveTo(x, y + chipHeight, x, y + chipHeight - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.stroke();

        ctx.fillStyle = colorToRgba(theme.label);
        ctx.textAlign = "center";
        ctx.font = "600 13px Microsoft YaHei, Segoe UI, sans-serif";
        ctx.fillText(theme.name, x + chipWidth / 2, y + 21);
        ctx.restore();
    }

    draw() {
        const ctx = this.ctx;
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        ctx.clearRect(0, 0, this.width, this.height);

        const activeTheme = this.drawBackground(ctx);
        this.drawStars(ctx, activeTheme);
        this.drawParticles(ctx);
        this.drawBullets(ctx);
        this.drawPickups(ctx);
        this.drawEnemies(ctx);
        this.drawPlayer(ctx);

        if (this.flash > 0) {
            ctx.fillStyle = `rgba(255,255,255,${this.flash * 0.45})`;
            ctx.fillRect(0, 0, this.width, this.height);
        }

        if (this.scene === "idle") {
            this.drawOverlay(ctx, "点击开始游戏", "进入战斗后会自动射击，你可以立刻看到战机和敌机。");
        } else if (this.scene === "paused") {
            this.drawOverlay(ctx, "游戏已暂停", "点击继续按钮即可恢复战斗。");
        } else if (this.scene === "over") {
            this.drawOverlay(ctx, "本局结束", "成绩会自动尝试上传到在线排行榜。");
        }
    }

    drawStars(ctx, theme) {
        this.stars.forEach((star) => {
            const twinkle = 0.72 + Math.sin(this.elapsed * star.twinkle + star.x * 0.02) * 0.28;
            ctx.fillStyle = colorToRgba(theme.star, star.alpha * twinkle);
            ctx.fillRect(star.x, star.y, star.size, star.size);
        });
    }

    drawParticles(ctx) {
        this.particles.forEach((particle) => {
            ctx.globalAlpha = particle.alpha;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        });
    }

    drawBullets(ctx) {
        this.bullets.forEach((bullet) => {
            const bulletWidth = bullet.width || 5;
            const bulletHeight = bullet.height || 20;
            ctx.fillStyle = bullet.glowColor || "rgba(143, 249, 255, 0.36)";
            ctx.beginPath();
            ctx.ellipse(bullet.x, bullet.y - bulletHeight * 0.28, bulletWidth * 1.8, bulletHeight * 0.82, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = bullet.color || "#8ff9ff";
            ctx.fillRect(bullet.x - bulletWidth / 2, bullet.y - bulletHeight, bulletWidth, bulletHeight);

            ctx.fillStyle = bullet.coreColor || "#ffffff";
            ctx.fillRect(bullet.x - 1, bullet.y - bulletHeight + 2, 2, bulletHeight - 6);
        });

        this.enemyBullets.forEach((bullet) => {
            ctx.fillStyle = bullet.glowColor || "rgba(255, 126, 149, 0.26)";
            ctx.beginPath();
            ctx.arc(bullet.x, bullet.y, bullet.radius * 1.8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = bullet.color;
            ctx.beginPath();
            ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = bullet.coreColor || "#fff7ef";
            ctx.beginPath();
            ctx.arc(bullet.x, bullet.y, Math.max(1.8, bullet.radius * 0.44), 0, Math.PI * 2);
            ctx.fill();
        });
    }

    drawPickups(ctx) {
        this.pickups.forEach((pickup) => {
            ctx.save();
            ctx.translate(pickup.x, pickup.y);
            ctx.rotate(pickup.rotation);
            ctx.fillStyle = pickup.color;
            ctx.beginPath();
            ctx.moveTo(0, -9);
            ctx.lineTo(9, 0);
            ctx.lineTo(0, 9);
            ctx.lineTo(-9, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        });
    }

    drawEnemies(ctx) {
        this.enemies.forEach((enemy) => {
            const visual = getEnemyVisualStyle(enemy.kind);
            const pulse = 0.5 + Math.sin(this.elapsed * 8 + enemy.phase * 2.4) * 0.5;
            ctx.save();
            ctx.translate(enemy.x, enemy.y);

            const glow = ctx.createRadialGradient(0, 4, 4, 0, 8, enemy.kind === "boss" ? enemy.width * 0.95 : enemy.width * 0.8);
            glow.addColorStop(0, visual.glow);
            glow.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.ellipse(0, 8, enemy.width * 0.82, enemy.height * 0.78, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = visual.engine;
            if (enemy.kind === "boss") {
                [-0.42, -0.16, 0.16, 0.42].forEach((offset) => {
                    ctx.beginPath();
                    ctx.moveTo(enemy.width * offset - 6, enemy.height * 0.28);
                    ctx.lineTo(enemy.width * offset + 6, enemy.height * 0.28);
                    ctx.lineTo(enemy.width * offset, enemy.height * (0.56 + pulse * 0.12));
                    ctx.closePath();
                    ctx.fill();
                });
            } else {
                [-0.18, 0.18].forEach((offset) => {
                    ctx.beginPath();
                    ctx.moveTo(enemy.width * offset - 4, enemy.height * 0.24);
                    ctx.lineTo(enemy.width * offset + 4, enemy.height * 0.24);
                    ctx.lineTo(enemy.width * offset, enemy.height * (0.48 + pulse * 0.12));
                    ctx.closePath();
                    ctx.fill();
                });
            }

            const hull = ctx.createLinearGradient(0, -enemy.height / 2, 0, enemy.height / 2);
            hull.addColorStop(0, visual.primary);
            hull.addColorStop(0.55, visual.secondary);
            hull.addColorStop(1, visual.shadow);
            ctx.fillStyle = hull;

            ctx.beginPath();
            if (enemy.kind === "boss") {
                ctx.moveTo(0, -enemy.height / 2);
                ctx.lineTo(enemy.width * 0.38, -enemy.height * 0.14);
                ctx.lineTo(enemy.width * 0.5, enemy.height * 0.12);
                ctx.lineTo(enemy.width * 0.28, enemy.height / 2);
                ctx.lineTo(0, enemy.height * 0.28);
                ctx.lineTo(-enemy.width * 0.28, enemy.height / 2);
                ctx.lineTo(-enemy.width * 0.5, enemy.height * 0.12);
                ctx.lineTo(-enemy.width * 0.38, -enemy.height * 0.14);
            } else if (enemy.kind === "heavy") {
                ctx.moveTo(0, -enemy.height / 2);
                ctx.lineTo(enemy.width * 0.42, -enemy.height * 0.08);
                ctx.lineTo(enemy.width * 0.5, enemy.height * 0.16);
                ctx.lineTo(enemy.width * 0.18, enemy.height / 2);
                ctx.lineTo(-enemy.width * 0.18, enemy.height / 2);
                ctx.lineTo(-enemy.width * 0.5, enemy.height * 0.16);
                ctx.lineTo(-enemy.width * 0.42, -enemy.height * 0.08);
            } else if (enemy.kind === "striker") {
                ctx.moveTo(0, -enemy.height / 2);
                ctx.lineTo(enemy.width * 0.44, enemy.height * 0.04);
                ctx.lineTo(enemy.width * 0.26, enemy.height / 2);
                ctx.lineTo(0, enemy.height * 0.22);
                ctx.lineTo(-enemy.width * 0.26, enemy.height / 2);
                ctx.lineTo(-enemy.width * 0.44, enemy.height * 0.04);
            } else {
                ctx.moveTo(0, -enemy.height / 2);
                ctx.lineTo(enemy.width * 0.46, enemy.height * 0.1);
                ctx.lineTo(enemy.width * 0.16, enemy.height / 2);
                ctx.lineTo(-enemy.width * 0.16, enemy.height / 2);
                ctx.lineTo(-enemy.width * 0.46, enemy.height * 0.1);
            }
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = visual.accent;
            if (enemy.kind === "boss") {
                ctx.beginPath();
                ctx.moveTo(-enemy.width * 0.3, -enemy.height * 0.05);
                ctx.lineTo(-enemy.width * 0.45, enemy.height * 0.12);
                ctx.lineTo(-enemy.width * 0.2, enemy.height * 0.1);
                ctx.closePath();
                ctx.moveTo(enemy.width * 0.3, -enemy.height * 0.05);
                ctx.lineTo(enemy.width * 0.45, enemy.height * 0.12);
                ctx.lineTo(enemy.width * 0.2, enemy.height * 0.1);
                ctx.closePath();
                ctx.fill();
            } else {
                ctx.beginPath();
                ctx.moveTo(-enemy.width * 0.14, -enemy.height * 0.08);
                ctx.lineTo(-enemy.width * 0.36, enemy.height * 0.18);
                ctx.lineTo(-enemy.width * 0.1, enemy.height * 0.12);
                ctx.closePath();
                ctx.moveTo(enemy.width * 0.14, -enemy.height * 0.08);
                ctx.lineTo(enemy.width * 0.36, enemy.height * 0.18);
                ctx.lineTo(enemy.width * 0.1, enemy.height * 0.12);
                ctx.closePath();
                ctx.fill();
            }

            ctx.fillStyle = visual.canopy;
            ctx.beginPath();
            if (enemy.kind === "boss") {
                ctx.ellipse(0, -enemy.height * 0.08, enemy.width * 0.12, enemy.height * 0.16, 0, 0, Math.PI * 2);
            } else {
                ctx.ellipse(0, -enemy.height * 0.1, enemy.width * 0.1, enemy.height * 0.12, 0, 0, Math.PI * 2);
            }
            ctx.fill();

            ctx.strokeStyle = "rgba(255,255,255,0.35)";
            ctx.lineWidth = enemy.kind === "boss" ? 2 : 1.4;
            ctx.beginPath();
            ctx.moveTo(0, -enemy.height * 0.3);
            ctx.lineTo(0, enemy.height * 0.18);
            ctx.moveTo(-enemy.width * 0.16, 0);
            ctx.lineTo(enemy.width * 0.16, 0);
            ctx.stroke();

            ctx.fillStyle = "rgba(255,255,255,0.15)";
            ctx.fillRect(-enemy.width / 2, enemy.height / 2 + 8, enemy.width, 5);
            ctx.fillStyle = visual.primary;
            ctx.fillRect(-enemy.width / 2, enemy.height / 2 + 8, enemy.width * (enemy.hp / enemy.maxHp), 5);

            ctx.restore();
        });
    }

    drawPlayer(ctx) {
        if (!this.player) {
            return;
        }

        ctx.save();
        ctx.translate(this.player.x, this.player.y);
        ctx.globalAlpha = this.player.invincible > 0 ? 0.75 : 1;
        drawPlayerShip(ctx, this.player.style || getPlayerPlaneStyle(this.selectedPlaneId), {
            scale: 1,
            enginePulse: 0.5 + Math.sin(this.elapsed * 16) * 0.5,
            showGlow: true,
        });
        ctx.restore();
    }

    drawOverlay(ctx, title, subtitle) {
        ctx.fillStyle = "rgba(2, 9, 14, 0.36)";
        ctx.fillRect(0, 0, this.width, this.height);

        ctx.fillStyle = "#f4ffff";
        ctx.textAlign = "center";
        ctx.font = "700 30px Microsoft YaHei, Segoe UI, sans-serif";
        ctx.fillText(title, this.width / 2, this.height * 0.42);

        ctx.fillStyle = "#d7eaed";
        ctx.font = "16px Microsoft YaHei, Segoe UI, sans-serif";
        ctx.fillText(subtitle, this.width / 2, this.height * 0.48);
    }
}

const soundEffects = new SceneSoundController();

const game = new PlaneBattleGame(elements.canvas, {
    onHud: updateHud,
    onStatus: setStatus,
    onSceneShift: (theme) => {
        soundEffects.playSceneShift(theme);
    },
    onPlayerFire: (planeStyle, powerTier) => {
        soundEffects.playPlayerFire(planeStyle, powerTier);
    },
    onExplosion: (enemy) => {
        soundEffects.playExplosion(enemy);
    },
    onPlayerHit: (amount) => {
        soundEffects.playPlayerHit(amount);
    },
    onBlast: (planeStyle) => {
        soundEffects.playBlast(planeStyle);
    },
    onGameOver: async (result) => {
        setStatus("本局结束，正在提交成绩...", "warn");
        elements.resultSummary.innerHTML = `
            得分 <strong>${result.score}</strong>，击毁 <strong>${result.kills}</strong> 架，
            存活 <strong>${result.survivalSeconds.toFixed(1)} 秒</strong>，
            命中率 <strong>${Math.round(result.accuracy * 100)}%</strong>。
        `;

        try {
            const response = await submitScore(result);
            renderLeaderboard(response.leaderboard);
            setStatus(`成绩上传成功，当前排名第 ${response.rank} 名。`, "success");
            setNetworkStatus("在线排行榜已连接", true);
            elements.resultSummary.innerHTML = `
                成绩上传成功。当前排名 <strong>第 ${response.rank} 名</strong>，
                本局得分 <strong>${result.score}</strong>，击毁 <strong>${result.kills}</strong> 架敌机。
            `;
        } catch (error) {
            setStatus("成绩上传失败，但你仍然可以继续本地游玩。", "warn");
            setNetworkStatus("当前为本地模式", false);
            elements.resultSummary.innerHTML = `
                本局已正常结束，但在线成绩提交失败。
                得分 <strong>${result.score}</strong>，击毁 <strong>${result.kills}</strong> 架敌机。
            `;
        }
    },
});

async function loadRemoteData() {
    renderTextList(elements.desktopControls, defaultConfig.desktopControls);
    renderTextList(elements.mobileControls, defaultConfig.mobileControls);
    renderTextList(elements.tipsList, defaultConfig.tips);

    try {
        const [config, scores] = await Promise.all([requestConfig(), requestScores()]);
        const tips = [...(config.tips || defaultConfig.tips)];
        if (!tips.some((item) => item.includes("机库") || item.includes("战机外观"))) {
            tips.push("开始前可在机库切换 3 种战机外观，性能保持一致。");
        }
        renderTextList(elements.desktopControls, config.desktopControls || defaultConfig.desktopControls);
        renderTextList(elements.mobileControls, config.mobileControls || defaultConfig.mobileControls);
        renderTextList(elements.tipsList, tips);
        renderLeaderboard(scores.leaderboard || []);
        setNetworkStatus("在线服务器已连接", true);
        setStatus("游戏已准备完成，点击开始即可进入战斗。", "success");
    } catch (error) {
        renderLeaderboard([]);
        setNetworkStatus("当前为本地模式", false);
        setStatus("服务器暂时未连通，但你现在仍然可以直接开始游戏。", "warn");
    }
}

async function bootstrap() {
    elements.playerName.value = state.playerName;
    renderPlaneOptions(state.playerPlaneId);
    game.setPlayerStyle(state.playerPlaneId);
    updateHud({
        score: 0,
        kills: 0,
        combo: 1,
        level: 1,
        hp: 100,
        energy: 0,
        survivalSeconds: 0,
        canBlast: false,
        paused: false,
    });

    try {
        await clearLegacyCache();
    } catch (error) {
        console.warn("清理旧缓存失败:", error);
    }

    await loadRemoteData();
}

elements.startButton.addEventListener("click", async () => {
    if (state.loading) {
        return;
    }

    state.loading = true;
    state.playerName = elements.playerName.value.trim() || "王牌飞行员";
    localStorage.setItem("plane-battle.player", state.playerName);
    state.sessionId = "";

    await soundEffects.activate();
    game.setPlayerStyle(state.playerPlaneId);
    game.start();
    elements.resultSummary.textContent = `${getPlayerPlaneStyle(state.playerPlaneId).name} 已出击，系统正在后台连接排行榜。`;

    try {
        const session = await createSession(state.playerName);
        state.sessionId = session.sessionId || "";
        setNetworkStatus("在线排行榜已连接", true);
    } catch (error) {
        setNetworkStatus("当前为本地模式", false);
    } finally {
        state.loading = false;
    }
});

elements.pauseButton.addEventListener("click", () => {
    game.togglePause();
});

elements.specialButton.addEventListener("click", () => {
    game.activateBlast();
});

elements.refreshButton.addEventListener("click", async () => {
    try {
        const scores = await requestScores();
        renderLeaderboard(scores.leaderboard || []);
        setStatus("排行榜已刷新。", "success");
        setNetworkStatus("在线服务器已连接", true);
    } catch (error) {
        setStatus("刷新失败，当前仍可继续本地游戏。", "warn");
        setNetworkStatus("当前为本地模式", false);
    }
});

window.addEventListener("error", (event) => {
    console.error(event.error || event.message);
    setStatus("页面遇到脚本错误，已切换到安全模式。请刷新重试。", "error");
});

bootstrap();
