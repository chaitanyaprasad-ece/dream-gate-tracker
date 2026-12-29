// Verified GATE EC/IN & Placement Practice Question Bank for Dream
window.DREAM_QUESTIONS = [
  // Network Theory
  {
    id: "q-net-1",
    subjectId: "network",
    topic: "Equivalent Resistance & Ohm's Law",
    prompt: "A 6 Ω resistor and a 3 Ω resistor are connected in parallel, and this combination is placed in series with a 2 Ω resistor across a 12 V DC source. What is the current supplied by the source?",
    options: ["2 A", "3 A", "4 A", "6 A"],
    answerIndex: 1,
    explanation: "Parallel combination: (6 × 3) / (6 + 3) = 2 Ω. Total resistance = 2 + 2 = 4 Ω. Source current I = 12 V / 4 Ω = 3 A."
  },
  {
    id: "q-net-2",
    subjectId: "network",
    topic: "Maximum Power Transfer",
    prompt: "A linear DC network has Thevenin voltage Vth = 20 V and Thevenin resistance Rth = 5 Ω. What is the maximum power that can be delivered to a purely resistive load?",
    options: ["10 W", "20 W", "40 W", "80 W"],
    answerIndex: 1,
    explanation: "Maximum power transfer occurs when RL = Rth = 5 Ω, giving Pmax = Vth² / (4 · Rth) = 400 / 20 = 20 W."
  },
  {
    id: "q-net-3",
    subjectId: "network",
    topic: "First-Order RL Transient",
    prompt: "A series RL circuit with R = 4 Ω and L = 2 H has zero initial inductor current. At t = 0, a 12 V DC step is applied. What is the current i(t) at t = 0.5 s?",
    options: ["3(1 - e⁻¹) A", "3e⁻¹ A", "6(1 - e⁻¹) A", "1.5 A"],
    answerIndex: 0,
    explanation: "Time constant τ = L / R = 2 / 4 = 0.5 s. Steady-state current I∞ = 12 / 4 = 3 A. Thus i(0.5) = 3(1 - e^(-0.5/0.5)) = 3(1 - e⁻¹) A."
  },

  // Signals & Systems
  {
    id: "q-sig-1",
    subjectId: "signals",
    topic: "Periodicity of Continuous Signals",
    prompt: "What is the fundamental period of the continuous-time signal x(t) = cos(4πt) + sin(6πt)?",
    options: ["0.5 s", "1/3 s", "1 s", "2 s"],
    answerIndex: 2,
    explanation: "T1 = 2π / 4π = 1/2 s and T2 = 2π / 6π = 1/3 s. The fundamental period is LCM(1/2, 1/3) = LCM(1,1) / GCD(2,3) = 1 s."
  },
  {
    id: "q-sig-2",
    subjectId: "signals",
    topic: "Signal Energy",
    prompt: "Find the total energy of the discrete-time signal x[n] = (0.5)ⁿ u[n].",
    options: ["1", "4/3", "2", "3/4"],
    answerIndex: 1,
    explanation: "E = Σ_{n=0}^{∞} (0.5)^{2n} = Σ_{n=0}^{∞} (0.25)^n = 1 / (1 - 0.25) = 4/3."
  },
  {
    id: "q-sig-3",
    subjectId: "signals",
    topic: "Sampling Theorem",
    prompt: "What is the Nyquist sampling rate for the signal x(t) = cos(200πt) + 3 sin(500πt)?",
    options: ["250 Hz", "350 Hz", "500 Hz", "700 Hz"],
    answerIndex: 2,
    explanation: "Component frequencies are f1 = 200π / 2π = 100 Hz and f2 = 500π / 2π = 250 Hz. fmax = 250 Hz, so Nyquist rate = 2 · fmax = 500 Hz."
  },

  // Engineering Mathematics
  {
    id: "q-math-1",
    subjectId: "maths",
    topic: "Linear Algebra — Eigenvalues",
    prompt: "What are the eigenvalues of the matrix A = [[4, 1], [2, 3]]?",
    options: ["1 and 6", "2 and 5", "3 and 4", "-2 and 5"],
    answerIndex: 1,
    explanation: "Trace(A) = 4 + 3 = 7 and det(A) = 12 - 2 = 10. Solving λ² - 7λ + 10 = 0 gives eigenvalues λ = 2 and λ = 5."
  },
  {
    id: "q-math-2",
    subjectId: "maths",
    topic: "Calculus — Limits",
    prompt: "Evaluate lim (x → 0) (1 - cos(2x)) / x².",
    options: ["0", "1", "2", "4"],
    answerIndex: 2,
    explanation: "Using 1 - cos(2x) = 2 sin²(x), the limit becomes lim (x → 0) 2 (sin(x)/x)² = 2 × 1² = 2."
  },
  {
    id: "q-math-3",
    subjectId: "maths",
    topic: "Probability",
    prompt: "Two fair six-sided dice are rolled simultaneously. What is the probability that the sum of the two numbers is 7?",
    options: ["1/12", "1/9", "1/6", "5/36"],
    answerIndex: 2,
    explanation: "There are 6 favorable outcomes: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) out of 36 total outcomes, so P = 6/36 = 1/6."
  },

  // General Aptitude
  {
    id: "q-apt-1",
    subjectId: "aptitude",
    topic: "Time, Speed & Distance",
    prompt: "A train 150 meters long crosses a stationary pole in 15 seconds. What is the speed of the train in km/h?",
    options: ["24 km/h", "30 km/h", "36 km/h", "45 km/h"],
    answerIndex: 2,
    explanation: "Speed = 150 / 15 = 10 m/s. Converting to km/h: 10 × (18 / 5) = 36 km/h."
  },
  {
    id: "q-apt-2",
    subjectId: "aptitude",
    topic: "Percentages",
    prompt: "If the price of an item is increased by 25%, by what percentage must the new price be reduced to restore the original price?",
    options: ["15%", "20%", "22.5%", "25%"],
    answerIndex: 1,
    explanation: "Let original price = 100. New price = 125. Reduction needed = (25 / 125) × 100 = 20%."
  },
  {
    id: "q-apt-3",
    subjectId: "aptitude",
    topic: "Time & Work",
    prompt: "Person A can complete a task in 12 days and Person B can complete the same task in 18 days. Working together, how many days will they take?",
    options: ["6.5 days", "7.2 days", "7.5 days", "8.0 days"],
    answerIndex: 1,
    explanation: "Combined rate = 1/12 + 1/18 = 5/36 task/day. Total time = 36/5 = 7.2 days."
  },

  // Digital Electronics
  {
    id: "q-dig-1",
    subjectId: "digital",
    topic: "Universal Gates",
    prompt: "What is the minimum number of 2-input NAND gates required to implement a 2-input XOR function (A ⊕ B)?",
    options: ["3", "4", "5", "6"],
    answerIndex: 1,
    explanation: "A standard two-input XOR gate can be implemented using exactly 4 two-input NAND gates."
  },
  {
    id: "q-dig-2",
    subjectId: "digital",
    topic: "Counters & Frequency Division",
    prompt: "A 4-bit binary ripple counter is clocked by a 16 MHz square wave. What is the frequency at the MSB output?",
    options: ["4 MHz", "2 MHz", "1 MHz", "500 kHz"],
    answerIndex: 2,
    explanation: "A 4-bit counter divides the input clock by 2⁴ = 16 at the MSB. f_MSB = 16 MHz / 16 = 1 MHz."
  },
  {
    id: "q-dig-3",
    subjectId: "digital",
    topic: "Number Systems",
    prompt: "What is the 8-bit 2's complement representation of -18?",
    options: ["11101101", "11101110", "10010010", "11101100"],
    answerIndex: 1,
    explanation: "+18 in 8-bit binary is 00010010. 1's complement = 11101101. Adding 1 gives 11101110."
  },

  // Control Systems
  {
    id: "q-ctrl-1",
    subjectId: "control",
    topic: "Time Response & Damping",
    prompt: "A unity feedback system has open-loop transfer function G(s) = 10 / (s(s + 2)). What is its damping ratio ζ?",
    options: ["0.1", "1/√10 (≈ 0.316)", "0.5", "1/√2 (≈ 0.707)"],
    answerIndex: 1,
    explanation: "Characteristic equation: s² + 2s + 10 = 0. So ωn = √10 and 2ζωn = 2 ⇒ ζ = 1 / √10 ≈ 0.316."
  },
  {
    id: "q-ctrl-2",
    subjectId: "control",
    topic: "Steady-State Error",
    prompt: "For a unity feedback system with G(s) = 20 / (s(s + 4)), what is the steady-state error for a unit ramp input r(t) = t u(t)?",
    options: ["0", "0.05", "0.2", "∞"],
    answerIndex: 2,
    explanation: "Velocity error constant Kv = lim(s→0) s·G(s) = 20 / 4 = 5. For a unit ramp, ess = 1 / Kv = 1 / 5 = 0.2."
  },
  {
    id: "q-ctrl-3",
    subjectId: "control",
    topic: "Frequency Response — Phase Margin",
    prompt: "At the gain crossover frequency ωgc of a feedback loop, the open-loop phase ∠G(jωgc)H(jωgc) is -135°. What is the Phase Margin?",
    options: ["35°", "45°", "135°", "-45°"],
    answerIndex: 1,
    explanation: "Phase Margin = 180° + ∠G(jωgc)H(jωgc) = 180° - 135° = 45°."
  },

  // EDC
  {
    id: "q-edc-1",
    subjectId: "edc",
    topic: "Mass Action Law",
    prompt: "Silicon at 300 K (ni = 1.5 × 10¹⁰ cm⁻³) is doped with donor concentration ND = 10¹⁶ cm⁻³. What is the equilibrium hole concentration p?",
    options: ["1.5 × 10⁴ cm⁻³", "2.25 × 10⁴ cm⁻³", "1.5 × 10⁶ cm⁻³", "2.25 × 10⁶ cm⁻³"],
    answerIndex: 1,
    explanation: "By mass action law, p = ni² / n ≈ (1.5 × 10¹⁰)² / 10¹⁶ = 2.25 × 10²⁰ / 10¹⁶ = 2.25 × 10⁴ cm⁻³."
  },
  {
    id: "q-edc-2",
    subjectId: "edc",
    topic: "Einstein Relation",
    prompt: "At T = 300 K (thermal voltage VT ≈ 26 mV), what is the ratio of diffusion coefficient to mobility (D / μ) for electrons in a non-degenerate semiconductor?",
    options: ["0.026 V", "0.26 V", "1.12 V", "26 V"],
    answerIndex: 0,
    explanation: "Einstein relation states D / μ = kT / q = VT ≈ 26 mV = 0.026 V."
  },
  {
    id: "q-edc-3",
    subjectId: "edc",
    topic: "PN Junction Depletion",
    prompt: "In an abrupt p⁺n step junction (NA ≫ ND), where does the depletion region predominantly extend?",
    options: ["Equally on p⁺ and n sides", "Predominantly into the p⁺ side", "Predominantly into the lightly doped n side", "Zero depletion width on either side"],
    answerIndex: 2,
    explanation: "Charge neutrality requires NA · xp = ND · xn. When NA ≫ ND, xn ≫ xp, so the depletion region extends mostly into the lightly doped n side."
  },

  // Measurements (IN)
  {
    id: "q-meas-1",
    subjectId: "measurements",
    topic: "Ammeter Shunt Design",
    prompt: "A PMMC meter movement has internal resistance Rm = 100 Ω and full-scale deflection current Im = 1 mA. What shunt resistance is needed to measure up to 10 mA?",
    options: ["10.00 Ω", "11.11 Ω", "90.00 Ω", "100.00 Ω"],
    answerIndex: 1,
    explanation: "Multiplying factor m = I / Im = 10 / 1 = 10. Rsh = Rm / (m - 1) = 100 / 9 ≈ 11.11 Ω."
  },
  {
    id: "q-meas-2",
    subjectId: "measurements",
    topic: "Limiting Error Analysis",
    prompt: "Two resistors R1 = 100 Ω ± 2% and R2 = 200 Ω ± 3% are connected in series. What is the maximum percentage limiting error in the total resistance?",
    options: ["2.33%", "2.50%", "2.67%", "5.00%"],
    answerIndex: 2,
    explanation: "Total R = 300 Ω. Absolute errors: ±2 Ω and ±6 Ω ⇒ total ±8 Ω. Percentage error = (8 / 300) × 100 = 2.67%."
  },
  {
    id: "q-meas-3",
    subjectId: "measurements",
    topic: "Two-Wattmeter Method",
    prompt: "In the two-wattmeter measurement of a balanced 3-phase inductive load, W1 = 1000 W and W2 = 500 W. What is the load power factor?",
    options: ["0.500", "0.707", "0.866", "1.000"],
    answerIndex: 2,
    explanation: "tan(φ) = √3 (W1 - W2) / (W1 + W2) = √3 × 500 / 1500 = 1/√3 ⇒ φ = 30° ⇒ cos(30°) = 0.866."
  },

  // Analog Electronics
  {
    id: "q-ana-1",
    subjectId: "analog",
    topic: "Ideal Op-Amp",
    prompt: "An ideal inverting op-amp amplifier has input resistor R1 = 2 kΩ and feedback resistor Rf = 10 kΩ. If Vin = 0.5 V, what is Vout?",
    options: ["+2.5 V", "-2.5 V", "-3.0 V", "-5.0 V"],
    answerIndex: 1,
    explanation: "For an inverting amplifier, Vout = -(Rf / R1) · Vin = -(10 / 2) × 0.5 = -2.5 V."
  },
  {
    id: "q-ana-2",
    subjectId: "analog",
    topic: "BJT / MOSFET Feedback",
    prompt: "In a Common-Emitter amplifier, removing the emitter bypass capacitor CE (leaving RE unbypassed) causes:",
    options: ["Higher voltage gain and lower input impedance", "Lower voltage gain and higher input impedance", "Higher voltage gain and higher output impedance", "Zero change in gain"],
    answerIndex: 1,
    explanation: "Emitter degeneration (series-series local feedback via RE) reduces voltage gain magnitude and increases input impedance."
  },
  {
    id: "q-ana-3",
    subjectId: "analog",
    topic: "Oscillators",
    prompt: "For a Wien-bridge oscillator using a non-inverting op-amp stage, what is the minimum non-inverting voltage gain required to sustain oscillation?",
    options: ["1", "2", "3", "29"],
    answerIndex: 2,
    explanation: "At f0 = 1/(2πRC), the feedback network attenuation β = 1/3. Barkhausen criterion A·β ≥ 1 requires A ≥ 3 (i.e., Rf / R1 ≥ 2)."
  },

  // Interview & Placement Prep
  {
    id: "q-int-1",
    subjectId: "interview",
    topic: "RC Step Intuition (VLSI / Analog)",
    prompt: "A series RC circuit (R = 1 kΩ, C = 1 μF) with zero initial charge is driven by a 5 V step at t = 0. What is the current immediately at t = 0⁺?",
    options: ["0 mA", "2.5 mA", "5 mA", "∞"],
    answerIndex: 2,
    explanation: "Capacitor voltage cannot change instantaneously, so VC(0⁺) = 0 V. All 5 V drops across R, giving i(0⁺) = 5 V / 1 kΩ = 5 mA."
  },
  {
    id: "q-int-2",
    subjectId: "interview",
    topic: "Static Timing Analysis (STA)",
    prompt: "Ignoring clock skew, which inequality must hold for a synchronous register-to-register path to avoid a setup-time violation?",
    options: ["tcq + tcomb + tsetup ≤ Tclk", "tcq + tcomb ≥ thold", "tcomb - tsetup ≥ Tclk", "tcq + thold ≤ tcomb"],
    answerIndex: 0,
    explanation: "Data launched on the rising clock edge arrives after tcq + tcomb and must stabilize at least tsetup before the next clock edge (Tclk)."
  },
  {
    id: "q-int-3",
    subjectId: "interview",
    topic: "CMOS Logic Design",
    prompt: "Why does a standard static CMOS inverter place PMOS in the pull-up network and NMOS in the pull-down network?",
    options: ["PMOS is faster than NMOS", "PMOS passes strong logic 1 (VDD) and NMOS passes strong logic 0 (GND)", "NMOS cannot conduct positive current", "It reduces gate count to 1 transistor"],
    answerIndex: 1,
    explanation: "An NMOS degrades a high output to VDD - Vth, while a PMOS degrades a low output to |Vtp|. Swapping them causes threshold drops on both rails."
  },

  // Communication Systems
  {
    id: "q-com-1",
    subjectId: "comm",
    topic: "Amplitude Modulation (AM)",
    prompt: "An AM transmitter has an unmodulated carrier power Pc = 100 W and modulation index μ = 0.8. What is the total transmitted power Pt?",
    options: ["100 W", "132 W", "164 W", "180 W"],
    answerIndex: 1,
    explanation: "Pt = Pc(1 + μ² / 2) = 100(1 + 0.64 / 2) = 100 × 1.32 = 132 W."
  },
  {
    id: "q-com-2",
    subjectId: "comm",
    topic: "Frequency Modulation (Carson's Rule)",
    prompt: "Using Carson's rule, what is the transmission bandwidth of an FM signal with peak frequency deviation Δf = 75 kHz and modulating frequency fm = 15 kHz?",
    options: ["90 kHz", "150 kHz", "180 kHz", "225 kHz"],
    answerIndex: 2,
    explanation: "Carson's Rule: BW = 2(Δf + fm) = 2(75 + 15) = 180 kHz."
  },
  {
    id: "q-com-3",
    subjectId: "comm",
    topic: "Shannon-Hartley Capacity",
    prompt: "A channel has bandwidth B = 3 kHz and linear Signal-to-Noise Ratio SNR = 7. What is its maximum theoretical channel capacity?",
    options: ["3 kbps", "6 kbps", "9 kbps", "21 kbps"],
    answerIndex: 2,
    explanation: "C = B · log2(1 + SNR) = 3000 × log2(1 + 7) = 3000 × 3 = 9000 bps = 9 kbps."
  },

  // EMFT
  {
    id: "q-emft-1",
    subjectId: "emft",
    topic: "Uniform Plane Waves",
    prompt: "What is the approximate intrinsic impedance η0 of free space?",
    options: ["50 Ω", "73 Ω", "120 Ω", "377 Ω"],
    answerIndex: 3,
    explanation: "η0 = √(μ0 / ε0) ≈ 120π Ω ≈ 376.7 Ω (commonly rounded to 377 Ω)."
  },
  {
    id: "q-emft-2",
    subjectId: "emft",
    topic: "Transmission Lines & VSWR",
    prompt: "A lossless transmission line with Z0 = 50 Ω is terminated in a purely resistive load ZL = 100 Ω. What is the VSWR on the line?",
    options: ["1.5", "2.0", "2.5", "3.0"],
    answerIndex: 1,
    explanation: "|Γ| = |100 - 50| / |100 + 50| = 1/3. VSWR = (1 + 1/3) / (1 - 1/3) = (4/3) / (2/3) = 2.0."
  },
  {
    id: "q-emft-3",
    subjectId: "emft",
    topic: "Rectangular Waveguides",
    prompt: "For an air-filled rectangular waveguide with broad dimension a and narrow dimension b (a > b), what is the cutoff frequency of the dominant TE10 mode?",
    options: ["c / (2b)", "c / (2a)", "c / a", "c / √(a² + b²)"],
    answerIndex: 1,
    explanation: "For TEmn modes, fc = (c/2)√((m/a)² + (n/b)²). With m = 1, n = 0, fc(TE10) = c / (2a)."
  }
];
