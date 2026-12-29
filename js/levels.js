/**
 * Four playable level definitions.
 * Each level defines:
 * - name: Display name
 * - background: Canvas background color
 * - spawn: { x, y } starting position for the player
 * - goal: { x, y, width, height } exit portal
 * - platforms: Array of { x, y, width, height }
 * - coins: Array of { x, y }
 * - hazards: Array of { x, y, width, height }
 */
export const LEVELS = [
    {
        name: "Level 1: First Steps",
        hint: "TIP: Move with Arrows, select nodes with A/D, pulse on beat with Space!",
        background: "#0d1321",
        spawn: { x: 40, y: 360 },
        goal: { x: 730, y: 200, width: 36, height: 48 },
        nodes: [
            { id: "N1", x: 180, y: 54, width: 72, height: 38, active: true, phase: 0 },
            { id: "N2", x: 540, y: 54, width: 72, height: 38, active: true, phase: Math.PI }
        ],
        sequence: ["N1", "N2"],
        platforms: [
            { x: 0, y: 410, width: 800, height: 40 },
            { x: 160, y: 340, width: 140, height: 18 },
            { x: 340, y: 280, width: 140, height: 18 },
            { x: 520, y: 248, width: 250, height: 18 }
        ],
        coins: [
            { x: 230, y: 310 },
            { x: 410, y: 250 },
            { x: 600, y: 218 }
        ],
        hazards: []
    },
    {
        name: "Level 2: Gap Runner",
        background: "#141124",
        spawn: { x: 30, y: 360 },
        goal: { x: 740, y: 120, width: 36, height: 48 },
        platforms: [
            { x: 0, y: 410, width: 180, height: 40 },
            { x: 240, y: 360, width: 110, height: 18 },
            { x: 410, y: 300, width: 110, height: 18 },
            { x: 260, y: 220, width: 120, height: 18 },
            { x: 450, y: 168, width: 350, height: 18 }
        ],
        coins: [
            { x: 295, y: 330 },
            { x: 465, y: 270 },
            { x: 320, y: 190 },
            { x: 600, y: 138 }
        ],
        hazards: [
            { x: 520, y: 152, width: 50, height: 16 }
        ]
    },
    {
        name: "Level 3: Spike Alley",
        sequence: ["N2", "N1", "N3"],
        background: "#1b1118",
        spawn: { x: 30, y: 360 },
        goal: { x: 740, y: 362, width: 36, height: 48 },
        platforms: [
            { x: 0, y: 410, width: 800, height: 40 },
            { x: 140, y: 330, width: 90, height: 18 },
            { x: 300, y: 270, width: 100, height: 18 },
            { x: 480, y: 270, width: 100, height: 18 },
            { x: 640, y: 330, width: 90, height: 18 }
        ],
        coins: [
            { x: 185, y: 300 },
            { x: 350, y: 240 },
            { x: 530, y: 240 },
            { x: 685, y: 300 }
        ],
        hazards: [
            { x: 180, y: 394, width: 100, height: 16 },
            { x: 340, y: 394, width: 120, height: 16 },
            { x: 520, y: 394, width: 100, height: 16 }
        ]
    },
    {
        name: "Level 4: Final Reactor Chamber",
        sequence: ["N1", "N3", "N5", "N7", "N2", "N4", "N6", "N8"],
        background: "#0f1c1e",
        spawn: { x: 30, y: 360 },
        goal: { x: 382, y: 52, width: 36, height: 48 },
        nodes: [
            // Array 1
            { id: "N1", x: 24, y: 54, width: 54, height: 32, active: true, phase: 0 },
            { id: "N2", x: 86, y: 54, width: 54, height: 32, active: true, phase: 0.6 },
            // Array 2
            { id: "N3", x: 224, y: 54, width: 54, height: 32, active: true, phase: 1.2 },
            { id: "N4", x: 286, y: 54, width: 54, height: 32, active: true, phase: 1.8 },
            // Array 3
            { id: "N5", x: 460, y: 54, width: 54, height: 32, active: true, phase: 2.4 },
            { id: "N6", x: 522, y: 54, width: 54, height: 32, active: true, phase: 3.0 },
            // Array 4
            { id: "N7", x: 660, y: 54, width: 54, height: 32, active: true, phase: 3.6 },
            { id: "N8", x: 722, y: 54, width: 54, height: 32, active: true, phase: 4.2 }
        ],
        platforms: [
            { x: 0, y: 410, width: 140, height: 40 },
            { x: 180, y: 350, width: 90, height: 18 },
            { x: 330, y: 290, width: 90, height: 18 },
            { x: 490, y: 230, width: 90, height: 18 },
            { x: 640, y: 170, width: 110, height: 18 },
            { x: 340, y: 100, width: 120, height: 18 }
        ],
        coins: [
            { x: 225, y: 320 },
            { x: 375, y: 260 },
            { x: 535, y: 200 },
            { x: 695, y: 140 },
            { x: 400, y: 70 }
        ],
        hazards: [
            { x: 360, y: 274, width: 30, height: 16 },
            { x: 680, y: 154, width: 30, height: 16 }
        ]
    }
];
