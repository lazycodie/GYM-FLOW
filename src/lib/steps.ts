/** Turns plain instruction text into a visual storyboard: pose per step, headline, and cue badges. */
export type Pose = "start" | "end";
export interface Cue { icon: string; label: string }
export interface VisualStep { n: number; pose: Pose; title: string; detail: string; cues: Cue[]; phase: string }


function cues(t: string): Cue[] {
  const c: Cue[] = [];
  if (/\b(exhale|breathe out)\b/i.test(t)) c.push({ icon: "wind", label: "Exhale" });
  if (/\b(inhale|breathe in)\b/i.test(t)) c.push({ icon: "lungs", label: "Inhale" });
  if (/\b(hold|pause|second|seconds|count)\b/i.test(t)) c.push({ icon: "clock", label: "Hold" });
  if (/\b(slow|slowly|control|controlled)\b/i.test(t)) c.push({ icon: "turtle", label: "Slow" });
  if (/\b(repeat|repetitions|reps)\b/i.test(t)) c.push({ icon: "repeat", label: "Repeat" });
  if (/\b(back straight|flat back|neutral|keep your back|don't|do not|avoid|never)\b/i.test(t)) c.push({ icon: "alert", label: "Form" });
  if (/\b(squeeze|contract|peak)\b/i.test(t)) c.push({ icon: "muscle", label: "Squeeze" });
  return c;
}

/** Headline = first sentence (or its first clause when long); detail = everything after it. */
function split(t: string) {
  const s = t.replace(/\s+/g, " ").trim();
  const sentences = s.split(/(?<=[.!?])\s+(?=[A-Z])/);
  const first = sentences[0].replace(/[.!]$/, "");
  const rest = sentences.slice(1).join(" ");
  if (first.length <= 120) return { title: first, detail: rest };
  const clause = first.match(/^(.{25,80}?)(,\s|;\s|\s-\s|\s(?:and|then|while|so that|until)\s)(.*)$/);
  if (clause) {
    const tail = clause[3].trim();
    return { title: clause[1].trim(), detail: (tail.charAt(0).toUpperCase() + tail.slice(1) + ". " + rest).trim() };
  }
  const words = first.split(" ");
  return { title: words.slice(0, 10).join(" ") + "…", detail: s };
}

const STRONG_MARK = /\b(will be|is|as) (your|the) (starting|start) position\b/i;
const SETUP_MARK = /\b(will be|is|as) (your|the) (starting|start) position\b|\bthis is the start\b|\bto begin\b|\bget into (the )?start/i;
const BACK_TO_START = /\b(back|return\w*)\b[^.]{0,40}\b(start|starting) position\b/i;
const STRETCH = /\b(lower|lowering|lowers|(?:come|coming|go|going|move|moving) (?:back )?down|descend|descending|bend(?:ing)? (?:your |the )?knees|sit back|squat down|drop|stretch|let (?:the|your) \w+ (?:down|hang))\b/gi;
const CONTRACT = /\b(raise|raising|press|pressing|push|pushing|pull|pulling|lift|lifting|curl|curling|extend|extending|squeeze|contract|straighten|straightening|drive|driving|row|rowing|rise|stand up|crunch|shrug|flex)\b/gi;

/** Muscle state a step ends in: "stretch" (lengthened) or "contract", decided by the last movement verb. */
type State = "stretch" | "contract";
function stateOf(raw: string): State | "start" | null {
  const t = raw.split(/\b(?:Tip|Note|Caution|Variations?)\b\s*:?/)[0];
  if (BACK_TO_START.test(t)) return "start";
  let last = -1, st: State | null = null;
  for (const [re, v] of [[STRETCH, "stretch"], [CONTRACT, "contract"]] as const) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(t))) if (m.index > last) { last = m.index; st = v; }
  }
  return st;
}

/**
 * Pictures: Everkinetic draws each move as [stretched, contracted]; free-exercise-db photos are [start, end].
 * Which one is the start depends on the move (a curl starts stretched, a squat or bench press starts contracted),
 * so it is inferred from the first movement: the start position is the opposite of it.
 */
export function startStateOf(steps: string[]): State {
  const setupEnd = findSetupEnd(steps);
  for (let i = setupEnd + 1; i < steps.length; i++) {
    const st = stateOf(steps[i]);
    if (st === "stretch") return "contract";
    if (st === "contract") return "stretch";
  }
  return "stretch";
}

function findSetupEnd(steps: string[]) {
  const isReturn = (t: string) => BACK_TO_START.test(t);
  const strong = steps.map((t, i) => (i < steps.length - 1 && STRONG_MARK.test(t) && !isReturn(t) ? i : -1)).filter((i) => i >= 0);
  if (strong.length) return strong[strong.length - 1];
  const weak = steps.findIndex((t, i) => i < steps.length - 1 && SETUP_MARK.test(t) && !isReturn(t));
  return Math.max(0, weak);
}

export function storyboard(steps: string[]): VisualStep[] {
  const setupEnd = findSetupEnd(steps);
  const start = startStateOf(steps);
  let cur: State = start;
  return steps.map((raw, i) => {
    const text = raw.trim();
    let phase: string;
    if (i <= setupEnd) {
      phase = "Setup";
    } else if (/^repeat\b|\brepeat (for|the|as|this)\b/i.test(text)) {
      cur = start; phase = "Repeat";
    } else {
      const st = stateOf(text);
      if (st) {
        const next = st === "start" ? start : st;
        phase = next === start ? (cur === start && st !== "start" ? "Move" : "Return") : "Move";
        cur = next;
      } else {
        phase = cur === start ? "Tip" : "Hold";
      }
    }
    if (phase === "Setup") cur = start;
    const pose: Pose = cur === start ? "start" : "end";
    const { title, detail } = split(text);
    return { n: i + 1, pose, title, detail, cues: cues(text), phase };
  });
}
