export type FormulaSubject = 'Mathematics' | 'Physics' | 'Chemistry';
export type FormulaGrade = 8 | 12;
export type FormulaMasteryStatus = 'unseen' | 'review' | 'known';

export interface FormulaCard {
  id: string;
  subject: FormulaSubject;
  grade: FormulaGrade;
  topicEn: string;
  topicAm: string;
  titleEn: string;
  titleAm: string;
  promptEn: string;
  promptAm: string;
  latex: string;
  variablesEn: string;
  variablesAm: string;
  tipEn: string;
  tipAm: string;
}

export const FORMULA_DECK: FormulaCard[] = [
  // ---------- MATHEMATICS (8) ----------
  {
    id: 'math-quadratic',
    subject: 'Mathematics',
    grade: 8,
    topicEn: 'Algebra',
    topicAm: 'አልጀብራ',
    titleEn: 'Quadratic Formula',
    titleAm: 'የሁለተኛ ዲግሪ እኩልዮሽ ቀመር',
    promptEn: 'What formula gives the roots of $ax^2 + bx + c = 0$?',
    promptAm: 'የ $ax^2 + bx + c = 0$ ሥሮችን የሚሰጠው ቀመር ምንድን ነው?',
    latex: '$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$',
    variablesEn: 'Discriminant $\\Delta = b^2 - 4ac$: $>0$ two real roots, $=0$ one repeated root, $<0$ no real roots.',
    variablesAm: '$\\Delta = b^2 - 4ac$: $>0$ ሁለት እውነተኛ ሥሮች፣ $=0$ አንድ ተደጋጋሚ ሥር፣ $<0$ እውነተኛ ሥር የለም።',
    tipEn: 'Always check the sign of $-b$ and divide the entire numerator by $2a$.',
    tipAm: 'የ $-b$ ምልክትን ሁልጊዜ ያረጋግጡ እና ሙሉውን አካፋይ በ $2a$ ያካፍሉ።',
  },
  {
    id: 'math-distance',
    subject: 'Mathematics',
    grade: 8,
    topicEn: 'Coordinate Geometry',
    topicAm: 'ኮኦርዲኔት ጂኦሜትሪ',
    titleEn: 'Distance Between Two Points',
    titleAm: 'በሁለት ነጥቦች መካከል ያለ ርቀት',
    promptEn: 'How do you find the distance $d$ between $(x_1, y_1)$ and $(x_2, y_2)$?',
    promptAm: 'በ $(x_1, y_1)$ እና $(x_2, y_2)$ መካከል ያለውን ርቀት $d$ እንዴት ያገኛሉ?',
    latex: '$$d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$$',
    variablesEn: '$(x_1, y_1)$ and $(x_2, y_2)$ are the coordinates of the two points.',
    variablesAm: '$(x_1, y_1)$ እና $(x_2, y_2)$ የሁለቱ ነጥቦች መገኛዎች (coordinates) ናቸው።',
    tipEn: 'Watch for classic Pythagorean triples like $3\\text{-}4\\text{-}5$ and $5\\text{-}12\\text{-}13$ to solve faster.',
    tipAm: 'በፍጥነት ለመፍታት እንደ $3\\text{-}4\\text{-}5$ እና $5\\text{-}12\\text{-}13$ ያሉ የፓይታጎራስ ቁጥሮችን ይለዩ።',
  },
  {
    id: 'math-arithmetic-nth',
    subject: 'Mathematics',
    grade: 12,
    topicEn: 'Sequences & Series',
    topicAm: 'ተከታታዮችና ድምሮች',
    titleEn: 'Arithmetic Sequence nth Term',
    titleAm: 'የአርቲሜቲክ ተከታታይ $n$ኛ አባል',
    promptEn: 'State the general term $a_n$ of an arithmetic sequence with common difference $d$.',
    promptAm: 'የጋራ ልዩነቱ $d$ የሆነ የአርቲሜቲክ ተከታታይ $n$ኛ አባል $a_n$ ቀመር ምንድን ነው?',
    latex: '$$a_n = a_1 + (n - 1)d$$',
    variablesEn: '$a_1$ is the first term, $d$ is the common difference, $n$ is the term position.',
    variablesAm: '$a_1$ የመጀመሪያው አባል፣ $d$ የጋራ ልዩነት፣ $n$ የአባሉ ተራ ቁጥር ነው።',
    tipEn: 'Remember it is $(n - 1)d$, not $nd$.',
    tipAm: '$nd$ ሳይሆን $(n - 1)d$ መሆኑን አይርሱ።',
  },
  {
    id: 'math-geometric-sum',
    subject: 'Mathematics',
    grade: 12,
    topicEn: 'Sequences & Series',
    topicAm: 'ተከታታዮችና ድምሮች',
    titleEn: 'Sum of Finite Geometric Series',
    titleAm: 'የተገደበ ጂኦሜትሪክ ድምር',
    promptEn: 'What is the sum $S_n$ of the first $n$ terms of a geometric series ($r \\neq 1$)?',
    promptAm: 'የመጀመሪያዎቹ $n$ የጂኦሜትሪክ አባላት ድምር $S_n$ ($r \\neq 1$) ምንድን ነው?',
    latex: '$$S_n = a_1 \\frac{1 - r^n}{1 - r}$$',
    variablesEn: '$a_1$ is the first term, $r$ is the common ratio, $n$ is the number of terms.',
    variablesAm: '$a_1$ የመጀመሪያው አባል፣ $r$ የጋራ ጥምርታ (ratio)፣ $n$ የአባላት ብዛት ነው።',
    tipEn: 'For an infinite series with $|r| < 1$, use $S_\\infty = \\frac{a_1}{1 - r}$.',
    tipAm: '$|r| < 1$ ለሆነ ማለቂያ የሌለው ድምር $S_\\infty = \\frac{a_1}{1 - r}$ ይጠቀሙ።',
  },
  {
    id: 'math-det-2x2',
    subject: 'Mathematics',
    grade: 12,
    topicEn: 'Matrices',
    topicAm: 'ማትሪክሶች',
    titleEn: 'Determinant of a 2×2 Matrix',
    titleAm: 'የ 2×2 ማትሪክስ ዲተርሚናንት',
    promptEn: 'How do you compute $\\det(A)$ for $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$?',
    promptAm: 'ለ $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ የ $\\det(A)$ ዋጋ እንዴት ይሰላል?',
    latex: '$$\\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc$$',
    variablesEn: 'Main diagonal product $ad$ minus secondary diagonal product $bc$.',
    variablesAm: 'የዋናው ሰያፍ ብዜት ($ad$) ሲቀነስ የሁለተኛው ሰያፍ ብዜት ($bc$)።',
    tipEn: 'A matrix has an inverse if and only if $\\det(A) \\neq 0$.',
    tipAm: 'አንድ ማትሪክስ ተገላቢጦሽ (inverse) የሚኖረው $\\det(A) \\neq 0$ ከሆነ ብቻ ነው።',
  },
  {
    id: 'math-power-rule',
    subject: 'Mathematics',
    grade: 12,
    topicEn: 'Calculus',
    topicAm: 'ካልኩለስ',
    titleEn: 'Derivative & Integral Power Rules',
    titleAm: 'የዴሪቬቲቭ እና ኢንቴግራል ፓወር ሕግ',
    promptEn: 'State the power rule for differentiating and integrating $x^n$ ($n \\neq -1$).',
    promptAm: 'የ $x^n$ ($n \\neq -1$) ዴሪቬቲቭ እና ኢንቴግራል ቀመሮችን ይጥቀሱ።',
    latex: '$$\\frac{d}{dx}(x^n) = nx^{n-1} \\qquad \\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$$',
    variablesEn: '$C$ is the constant of integration for indefinite integrals.',
    variablesAm: '$C$ ላልተወሰነ ኢንቴግራል የሚጨመር ቋሚ ቁጥር (constant) ነው።',
    tipEn: 'For definite integrals $\\int_a^b f(x)\\,dx = F(b) - F(a)$, $C$ cancels out.',
    tipAm: 'ለተወሰነ ኢንቴግራል $\\int_a^b f(x)\\,dx = F(b) - F(a)$፣ $C$ ይሰረዛል።',
  },
  {
    id: 'math-trig-identity',
    subject: 'Mathematics',
    grade: 12,
    topicEn: 'Trigonometry',
    topicAm: 'ትሪጎኖሜትሪ',
    titleEn: 'Pythagorean Trigonometric Identity',
    titleAm: 'የፓይታጎራስ ትሪጎኖሜትሪክ እኩልነት',
    promptEn: 'What fundamental identity links $\\sin\\theta$ and $\\cos\\theta$?',
    promptAm: '$\\sin\\theta$ እና $\\cos\\theta$ የሚያገናኘው መሰረታዊ እኩልነት ምንድን ነው?',
    latex: '$$\\sin^2\\theta + \\cos^2\\theta = 1$$',
    variablesEn: 'Dividing by $\\cos^2\\theta$ yields $1 + \\tan^2\\theta = \\sec^2\\theta$.',
    variablesAm: 'ሁሉንም በ $\\cos^2\\theta$ ስናካፍል $1 + \\tan^2\\theta = \\sec^2\\theta$ እናገኛለን።',
    tipEn: 'Combine with $\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$ on ESSLCE simplification items.',
    tipAm: 'በESSLCE ቀለል አድርግ ጥያቄዎች ላይ ከ $\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$ ጋር አጣምረው ይጠቀሙ።',
  },
  {
    id: 'math-log-rules',
    subject: 'Mathematics',
    grade: 12,
    topicEn: 'Logarithms',
    topicAm: 'ሎጋሪዝም',
    titleEn: 'Logarithm Exponential Form',
    titleAm: 'የሎጋሪዝም እና ኤክስፖኔንሻል ግንኙነት',
    promptEn: 'Convert $\\log_b(x) = y$ into equivalent exponential form.',
    promptAm: '$\\log_b(x) = y$ ወደ ኤክስፖኔንሻል መልኩ ይቀይሩ።',
    latex: '$$\\log_b(x) = y \\iff b^y = x$$',
    variablesEn: 'Requires base $b > 0$, $b \\neq 1$, and argument $x > 0$.',
    variablesAm: 'መሠረቱ $b > 0$, $b \\neq 1$ እና $x > 0$ መሆን አለባቸው።',
    tipEn: 'Check that your solution keeps the argument inside $\\log$ strictly positive.',
    tipAm: 'ያገኙት መልስ በ $\\log$ ውስጥ ያለውን ቁጥር አዎንታዊ (positive) ማድረጉን ያረጋግጡ።',
  },

  // ---------- PHYSICS (8) ----------
  {
    id: 'phys-kinematics-v2',
    subject: 'Physics',
    grade: 12,
    topicEn: 'Kinematics',
    topicAm: 'ኪነማቲክስ',
    titleEn: 'Time-Independent Motion Equation',
    titleAm: 'ያለ ሰዓት የእንቅስቃሴ እኩልዮሽ',
    promptEn: 'Relate initial velocity $u$, final velocity $v$, acceleration $a$, and displacement $s$.',
    promptAm: 'የመነሻ ፍጥነት $u$፣ መድረሻ ፍጥነት $v$፣ ፍጥነት ለውጥ $a$ እና ርቀት $s$ የሚያገናኘው ቀመር ምንድን ነው?',
    latex: '$$v^2 = u^2 + 2as$$',
    variablesEn: 'For vertical upward motion under gravity, replace $a$ with $-g$ ($\\approx -10\\text{ m/s}^2$).',
    variablesAm: 'ወደ ላይ ለሚወረወር አካል $a$ በ $-g$ ($\\approx -10\\text{ m/s}^2$) ይተካሉ።',
    tipEn: 'At maximum height, $v = 0$, giving $h_{\\max} = \\frac{u^2}{2g}$.',
    tipAm: 'በከፍተኛው ነጥብ ላይ $v = 0$ ስለሆነ $h_{\\max} = \\frac{u^2}{2g}$ ይሆናል።',
  },
  {
    id: 'phys-newton-second',
    subject: 'Physics',
    grade: 8,
    topicEn: 'Dynamics',
    topicAm: 'ዳይናሚክስ',
    titleEn: "Newton's Second Law",
    titleAm: 'የኒውተን ሁለተኛ ሕግ',
    promptEn: 'How does net force relate to mass $m$ and acceleration $a$?',
    promptAm: 'ጠቅላላ ኃይል ($F_{\\text{net}}$) ከመጠነ-ቁስ ($m$) እና ከፍጥነት ለውጥ ($a$) ጋር እንዴት ይዛመዳል?',
    latex: '$$F_{\\text{net}} = ma$$',
    variablesEn: '$F$ in newtons (N), $m$ in kilograms (kg), $a$ in $\\text{m/s}^2$.',
    variablesAm: '$F$ በኒውተን (N)፣ $m$ በኪሎግራም (kg)፣ $a$ በ $\\text{m/s}^2$ ይለካሉ።',
    tipEn: 'Always sum forces along the axis of motion before dividing by total mass.',
    tipAm: 'በአጠቃላይ መጠነ-ቁስ ከማካፈልዎ በፊት በእንቅስቃሴው አቅጣጫ ያሉትን ኃይሎች ይደምሩ።',
  },
  {
    id: 'phys-kinetic-energy',
    subject: 'Physics',
    grade: 8,
    topicEn: 'Work & Energy',
    topicAm: 'ሥራና ኃይል',
    titleEn: 'Kinetic & Potential Energy',
    titleAm: 'የእንቅስቃሴና የተከማቸ ኃይል',
    promptEn: 'Write the formulas for kinetic energy ($KE$) and gravitational potential energy ($PE$).',
    promptAm: 'የእንቅስቃሴ ኃይል ($KE$) እና የስበት የተከማቸ ኃይል ($PE$) ቀመሮችን ይጻፉ።',
    latex: '$$KE = \\frac{1}{2}mv^2 \\qquad PE = mgh$$',
    variablesEn: 'Both are measured in joules (J). Doubling speed $v$ quadruples $KE$.',
    variablesAm: 'ሁለቱም በጁል (J) ይለካሉ። ፍጥነት ($v$) በእጥፍ ሲጨምር $KE$ በአራት እጥፍ ይጨምራል።',
    tipEn: 'Without friction, mechanical energy $KE + PE$ stays constant.',
    tipAm: 'ግጭት በሌለበት ሁኔታ አጠቃላይ ሜካኒካል ኃይል ($KE + PE$) አይለወጥም።',
  },
  {
    id: 'phys-momentum-impulse',
    subject: 'Physics',
    grade: 12,
    topicEn: 'Momentum',
    topicAm: 'ሞመንተም',
    titleEn: 'Impulse-Momentum Theorem',
    titleAm: 'የኢምፐልስና ሞመንተም ሕግ',
    promptEn: 'Relate impulse $J$ to average force, time interval, and change in momentum.',
    promptAm: 'ኢምፐልስ ($J$) ከኃይል፣ ከጊዜ እና ከሞመንተም ለውጥ ጋር እንዴት ይገናኛል?',
    latex: '$$J = F\\Delta t = m(v - u)$$',
    variablesEn: 'Unit: $\\text{N}\\cdot\\text{s} = \\text{kg}\\cdot\\text{m/s}$ (vector quantity).',
    variablesAm: 'መለኪያ፦ $\\text{N}\\cdot\\text{s} = \\text{kg}\\cdot\\text{m/s}$ (ቬክተር መጠን)።',
    tipEn: 'Remember velocity signs when a ball rebounds in the opposite direction.',
    tipAm: 'አንድ ኳስ ተመልሶ ወደ ተቃራኒ አቅጣጫ ሲሄድ የፍጥነት ምልክቱን (+ / -) አይርሱ።',
  },
  {
    id: 'phys-ohms-power',
    subject: 'Physics',
    grade: 8,
    topicEn: 'Electricity',
    topicAm: 'ኤሌክትሪክ',
    titleEn: "Ohm's Law & Electrical Power",
    titleAm: 'የኦም ሕግና የኤሌክትሪክ ኃይል መጠን',
    promptEn: 'Connect voltage $V$, current $I$, resistance $R$, and electrical power $P$.',
    promptAm: 'ቮልቴጅ $V$፣ ኮረንቲ $I$፣ ተቃውሞ $R$ እና ፓወር $P$ የሚያገናኙትን ቀመሮች ይጥቀሱ።',
    latex: '$$V = IR \\qquad P = IV = I^2R = \\frac{V^2}{R}$$',
    variablesEn: '$V$ in volts (V), $I$ in amperes (A), $R$ in ohms ($\\Omega$), $P$ in watts (W).',
    variablesAm: '$V$ በቮልት (V)፣ $I$ በአምፒር (A)፣ $R$ በኦም ($\\Omega$)፣ $P$ በዋት (W)።',
    tipEn: 'In parallel circuits $V$ is the same across branches; in series $I$ is the same.',
    tipAm: 'በትይዩ (parallel) ሰርኪውት $V$ እኩል ነው፤ በተከታታይ (series) ደግሞ $I$ እኩል ነው።',
  },
  {
    id: 'phys-parallel-resistors',
    subject: 'Physics',
    grade: 12,
    topicEn: 'Circuits',
    topicAm: 'ሰርኪውቶች',
    titleEn: 'Equivalent Parallel Resistance',
    titleAm: 'የትይዩ ተቃዋሚዎች አቻ ተቃውሞ',
    promptEn: 'How do you find $R_{\\text{eq}}$ for resistors connected in parallel?',
    promptAm: 'በትይዩ (parallel) ለተገናኙ ተቃዋሚዎች አቻ ተቃውሞ $R_{\\text{eq}}$ እንዴት ይሰላል?',
    latex: '$$\\frac{1}{R_{\\text{eq}}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\cdots$$',
    variablesEn: 'For two resistors only: $R_{\\text{eq}} = \\frac{R_1 R_2}{R_1 + R_2}$.',
    variablesAm: 'ለሁለት ተቃዋሚዎች ብቻ፦ $R_{\\text{eq}} = \\frac{R_1 R_2}{R_1 + R_2}$።',
    tipEn: 'Never forget to take the reciprocal at the end; $R_{\\text{eq}}$ is always smaller than the smallest resistor.',
    tipAm: 'መጨረሻ ላይ መገልበጥዎን አይርሱ፤ $R_{\\text{eq}}$ ሁልጊዜ ከትንሹ ተቃዋሚ ያንሳል።',
  },
  {
    id: 'phys-wave-speed',
    subject: 'Physics',
    grade: 12,
    topicEn: 'Waves',
    topicAm: 'ሞገዶች',
    titleEn: 'Universal Wave Equation',
    titleAm: 'የሞገድ ፍጥነት ቀመር',
    promptEn: 'Relate wave speed $v$, frequency $f$, and wavelength $\\lambda$.',
    promptAm: 'የሞገድ ፍጥነት $v$፣ ፍሪኩዌንሲ $f$ እና የሞገድ ርዝመት $\\lambda$ የሚያገናኘው ቀመር ምንድን ነው?',
    latex: '$$v = f\\lambda \\qquad f = \\frac{1}{T}$$',
    variablesEn: '$T$ is the period in seconds, $f$ in hertz (Hz), $\\lambda$ in meters (m).',
    variablesAm: '$T$ ጊዜ (period) በሰከንድ፣ $f$ በኸርዝ (Hz)፣ $\\lambda$ በሜትር (m)።',
    tipEn: 'When light enters glass from air, $f$ stays constant while $v$ and $\\lambda$ decrease.',
    tipAm: 'ብርሃን ከአየር ወደ መስታወት ሲገባ $f$ አይለወጥም፤ $v$ እና $\\lambda$ ግን ይቀንሳሉ።',
  },
  {
    id: 'phys-photoelectric',
    subject: 'Physics',
    grade: 12,
    topicEn: 'Modern Physics',
    topicAm: 'ዘመናዊ ፊዚክስ',
    titleEn: "Einstein's Photoelectric Equation",
    titleAm: 'የአንስታይን ፎቶኤሌክትሪክ እኩልዮሽ',
    promptEn: 'How is the maximum kinetic energy $K_{\\max}$ of emitted photoelectrons calculated?',
    promptAm: 'የሚወጡ ፎቶኤሌክትሮኖች ከፍተኛ የእንቅስቃሴ ኃይል $K_{\\max}$ እንዴት ይሰላል?',
    latex: '$$K_{\\max} = hf - \\phi = hf - hf_0$$',
    variablesEn: '$h$ is Planck’s constant, $f$ is light frequency, $\\phi$ is the metal’s work function.',
    variablesAm: '$h$ የፕላንክ ቋሚ፣ $f$ የብርሃን ፍሪኩዌንሲ፣ $\\phi$ የብረቱ የሥራ ተግባር (work function)።',
    tipEn: 'Higher intensity increases emission rate (current), not $K_{\\max}$.',
    tipAm: 'የብርሃን ጥንካሬ (intensity) ሲጨምር የኤሌክትሮኖች ብዛት ይጨምራል እንጂ $K_{\\max}$ አይጨምርም።',
  },

  // ---------- CHEMISTRY (8) ----------
  {
    id: 'chem-ideal-gas',
    subject: 'Chemistry',
    grade: 12,
    topicEn: 'Gases',
    topicAm: 'ጋዞች',
    titleEn: 'Ideal Gas Law',
    titleAm: 'የአይዲያል ጋዝ ሕግ',
    promptEn: 'Write the equation linking pressure $P$, volume $V$, moles $n$, and temperature $T$.',
    promptAm: 'ግፊት $P$፣ መጠን $V$፣ ሞል $n$ እና ሙቀት $T$ የሚያገናኘውን ቀመር ይጻፉ።',
    latex: '$$PV = nRT$$',
    variablesEn: '$R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K})$; always convert $T$ to Kelvin.',
    variablesAm: '$R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K})$፤ ሙቀትን ሁልጊዜ ወደ ኬልቪን ($T = °\\text{C} + 273$) ይቀይሩ።',
    tipEn: 'At STP ($0°\\text{C}$, $1\\text{ atm}$), $1\\text{ mol}$ of any ideal gas occupies $22.4\\text{ L}$.',
    tipAm: 'በSTP ($0°\\text{C}$, $1\\text{ atm}$)፣ $1\\text{ mol}$ አይዲያል ጋዝ $22.4\\text{ L}$ ቦታ ይይዛል።',
  },
  {
    id: 'chem-molarity',
    subject: 'Chemistry',
    grade: 12,
    topicEn: 'Solutions',
    topicAm: 'ሙሙቶች',
    titleEn: 'Molarity & Dilution',
    titleAm: 'ሞላሪቲ እና መበረዝ (Dilution)',
    promptEn: 'Define molarity $M$ and state the dilution formula.',
    promptAm: 'ሞላሪቲ $M$ እና የመበረዝ (dilution) ቀመሩን ይጥቀሱ።',
    latex: '$$M = \\frac{n}{V_{\\text{(L)}}} \\qquad M_1V_1 = M_2V_2$$',
    variablesEn: '$n$ is moles of solute ($\\text{mass}/\\text{molar mass}$); $V$ must be in liters for $M$.',
    variablesAm: '$n$ የሙሙቱ ሞል ($\\text{mass}/\\text{molar mass}$)፤ $V$ በሊትር መሆን አለበት።',
    tipEn: 'In $M_1V_1 = M_2V_2$, volume units just need to match on both sides.',
    tipAm: 'በ $M_1V_1 = M_2V_2$ ውስጥ የሁለቱም ጎኖች የ $V$ መለኪያ ተመሳሳይ መሆን ብቻ በቂ ነው።',
  },
  {
    id: 'chem-ph-poh',
    subject: 'Chemistry',
    grade: 12,
    topicEn: 'Acids & Bases',
    topicAm: 'አሲዶች እና ቤዞች',
    titleEn: 'pH, pOH & Water Ionization',
    titleAm: 'pH፣ pOH እና የውሃ ግንኙነት',
    promptEn: 'How are $\\text{pH}$, $\\text{pOH}$, and $[\\text{H}^+]$ related at $25°\\text{C}$?',
    promptAm: 'በ $25°\\text{C}$ $\\text{pH}$፣ $\\text{pOH}$ እና $[\\text{H}^+]$ እንዴት ይገናኛሉ?',
    latex: '$$\\text{pH} = -\\log[\\text{H}^+] \\qquad \\text{pH} + \\text{pOH} = 14$$',
    variablesEn: 'Strong acids dissociate completely; $K_w = [\\text{H}^+][\\text{OH}^-] = 1.0 \\times 10^{-14}$.',
    variablesAm: 'ጠንካራ አሲዶች ሙሉ በሙሉ ይከፋፈላሉ፤ $K_w = [\\text{H}^+][\\text{OH}^-] = 1.0 \\times 10^{-14}$።',
    tipEn: 'If $[\\text{H}^+] = 10^{-3}\\text{ M}$, then $\\text{pH} = 3$ and $\\text{pOH} = 11$.',
    tipAm: '$[\\text{H}^+] = 10^{-3}\\text{ M}$ ከሆነ፣ $\\text{pH} = 3$ እና $\\text{pOH} = 11$ ይሆናሉ።',
  },
  {
    id: 'chem-enthalpy',
    subject: 'Chemistry',
    grade: 12,
    topicEn: 'Thermochemistry',
    topicAm: 'ቴርሞኬሚስትሪ',
    titleEn: 'Heat Transfer Equation',
    titleAm: 'የሙቀት ሽግግር ቀመር',
    promptEn: 'Calculate the heat $q$ absorbed or released when temperature changes by $\\Delta T$.',
    promptAm: 'ሙቀት በ $\\Delta T$ ሲቀየር የሚወሰደው ወይም የሚወጣው ሙቀት $q$ እንዴት ይሰላል?',
    latex: '$$q = mc\\Delta T$$',
    variablesEn: '$m$ is mass (g), $c$ is specific heat capacity, $\\Delta T = T_{\\text{final}} - T_{\\text{initial}}$.',
    variablesAm: '$m$ መጠነ-ቁስ (g)፣ $c$ ልዩ የሙቀት አቅም፣ $\\Delta T = T_{\\text{final}} - T_{\\text{initial}}$።',
    tipEn: 'Negative $\\Delta H$ means exothermic (releases heat); positive means endothermic.',
    tipAm: 'አሉታዊ $\\Delta H$ ሙቀት አውጪ (exothermic) ነው፤ አዎንታዊ ደግሞ ሙቀት ወሳጅ (endothermic) ነው።',
  },
  {
    id: 'chem-density',
    subject: 'Chemistry',
    grade: 8,
    topicEn: 'Matter',
    topicAm: 'ቁስ አካል',
    titleEn: 'Density Formula',
    titleAm: 'የጥግግት (Density) ቀመር',
    promptEn: 'Express density $\\rho$ in terms of mass $m$ and volume $V$.',
    promptAm: 'ጥግግት $\\rho$ በመጠነ-ቁስ $m$ እና በመጠን $V$ እንዴት ይገለጻል?',
    latex: '$$\\rho = \\frac{m}{V}$$',
    variablesEn: 'Common units: $\\text{g/cm}^3 = \\text{g/mL}$ or $\\text{kg/m}^3$.',
    variablesAm: 'የተለመዱ መለኪያዎች፦ $\\text{g/cm}^3 = \\text{g/mL}$ ወይም $\\text{kg/m}^3$።',
    tipEn: 'Water has a density of approximately $1.0\\text{ g/mL}$; less dense objects float.',
    tipAm: 'የውሃ ጥግግት በግምት $1.0\\text{ g/mL}$ ነው፤ ከዚህ ያነሰ ጥግግት ያላቸው አካላት ይንሳፈፋሉ።',
  },
  {
    id: 'chem-equilibrium-kc',
    subject: 'Chemistry',
    grade: 12,
    topicEn: 'Equilibrium',
    topicAm: 'ኬሚካላዊ ሚዛን',
    titleEn: 'Equilibrium Constant $K_c$',
    titleAm: 'የሚዛን ቋሚ ቁጥር $K_c$',
    promptEn: 'Write the $K_c$ expression for $a\\text{A} + b\\text{B} \\rightleftharpoons c\\text{C} + d\\text{D}$.',
    promptAm: 'ለ $a\\text{A} + b\\text{B} \\rightleftharpoons c\\text{C} + d\\text{D}$ የ $K_c$ አገላለጽን ይጻፉ።',
    latex: '$$K_c = \\frac{[\\text{C}]^c[\\text{D}]^d}{[\\text{A}]^a[\\text{B}]^b}$$',
    variablesEn: 'Products over reactants raised to stoichiometric coefficients; omit pure solids and liquids.',
    variablesAm: 'ምርቶች በተገባሪዎች ላይ ተካፍለው በኮኤፊሸንታቸው ይነሳሉ፤ ጠንካራ (s) እና ፈሳሽ (l) አይካተቱም።',
    tipEn: 'Only a change in temperature alters the numerical value of $K_c$.',
    tipAm: 'የ $K_c$ ዋጋን የሚቀይረው የሙቀት መጠን ለውጥ ብቻ ነው።',
  },
  {
    id: 'chem-percent-yield',
    subject: 'Chemistry',
    grade: 12,
    topicEn: 'Stoichiometry',
    topicAm: 'ስቶይኪዮሜትሪ',
    titleEn: 'Percentage Yield',
    titleAm: 'መቶኛ ምርት (Percent Yield)',
    promptEn: 'How do you compute percentage yield from actual and theoretical yields?',
    promptAm: 'ከተገኘው ምርት (actual) እና ከንድፈ-ሀሳባዊ ምርት (theoretical) መቶኛ ምርት እንዴት ይሰላል?',
    latex: '$$\\%\\text{ yield} = \\frac{\\text{actual yield}}{\\text{theoretical yield}} \\times 100\\%$$',
    variablesEn: 'Theoretical yield is always calculated from the limiting reactant.',
    variablesAm: 'ንድፈ-ሀሳባዊ ምርት ሁልጊዜ የሚሰላው ከውስን ተገባሪው (limiting reactant) ነው።',
    tipEn: 'Percentage yield cannot exceed $100\\%$ for a pure, dry product.',
    tipAm: 'ለንጹህና ደረቅ ምርት መቶኛ ምርት ከ $100\\%$ መብለጥ አይችልም።',
  },
  {
    id: 'chem-faraday',
    subject: 'Chemistry',
    grade: 12,
    topicEn: 'Electrochemistry',
    topicAm: 'ኤሌክትሮኬሚስትሪ',
    titleEn: 'Faraday Charge & Cell Potential',
    titleAm: 'የፋራዴይ ቻርጅ እና የሴል ፖቴንሻል',
    promptEn: 'Relate charge $Q$, current $I$, time $t$, and standard cell voltage $E^\\circ_{\\text{cell}}$.',
    promptAm: 'ቻርጅ $Q$፣ ኮረንቲ $I$፣ ጊዜ $t$ እና የሴል ቮልቴጅ $E^\\circ_{\\text{cell}}$ ቀመሮችን ይጥቀሱ።',
    latex: '$$Q = It \\qquad E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}$$',
    variablesEn: '$1\\text{ F} \\approx 96500\\text{ C/mol } e^-$. Spontaneous reaction when $E^\\circ_{\\text{cell}} > 0$.',
    variablesAm: '$1\\text{ F} \\approx 96500\\text{ C/mol } e^-$። $E^\\circ_{\\text{cell}} > 0$ ከሆነ ምላሹ በራሱ ይካሄዳል።',
    tipEn: 'Convert time $t$ from minutes or hours into seconds before computing $Q = It$.',
    tipAm: '$Q = It$ ከማስላትዎ በፊት ጊዜን ($t$) ከደቂቃ ወይም ከሰዓት ወደ ሰከንድ ይቀይሩ።',
  },
];

export interface FormulaFilterOptions {
  subject?: 'All' | FormulaSubject;
  grade?: 'All' | FormulaGrade;
  query?: string;
  onlyBookmarked?: boolean;
  bookmarkedIds?: string[];
}

export function filterFormulas(
  cards: FormulaCard[],
  options: FormulaFilterOptions,
): FormulaCard[] {
  const subject = options.subject ?? 'All';
  const grade = options.grade ?? 'All';
  const query = (options.query ?? '').trim().toLowerCase();
  const bookmarkedSet = new Set(options.bookmarkedIds ?? []);

  return cards.filter((card) => {
    if (subject !== 'All' && card.subject !== subject) return false;
    if (grade !== 'All' && card.grade !== grade) return false;
    if (options.onlyBookmarked && !bookmarkedSet.has(card.id)) return false;
    if (query) {
      const haystack = [
        card.titleEn,
        card.titleAm,
        card.topicEn,
        card.topicAm,
        card.subject,
        card.variablesEn,
        card.variablesAm,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function shuffleFormulaDeck(
  cards: FormulaCard[],
  rng: () => number = Math.random,
): FormulaCard[] {
  const copy = cards.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function computeFlashcardMastery(
  cards: FormulaCard[],
  masteryMap: Record<string, FormulaMasteryStatus>,
): {
  total: number;
  knownCount: number;
  reviewCount: number;
  unseenCount: number;
  percent: number;
} {
  let knownCount = 0;
  let reviewCount = 0;
  for (const card of cards) {
    const st = masteryMap[card.id] ?? 'unseen';
    if (st === 'known') knownCount += 1;
    else if (st === 'review') reviewCount += 1;
  }
  const total = cards.length;
  const unseenCount = Math.max(0, total - knownCount - reviewCount);
  const percent = total > 0 ? Math.round((knownCount / total) * 100) : 0;
  return { total, knownCount, reviewCount, unseenCount, percent };
}

export function isValidFormulaId(id: string): boolean {
  return FORMULA_DECK.some((card) => card.id === id);
}
