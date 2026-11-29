"""Merge Everkinetic line-art illustrations (CC BY-SA 4.0) into GymFlow data.

Usage: python3 scripts/build-illustrations.py <path-to-everkinetic-data-checkout>
Writes src/data/illustrations.json:
  { "commit": str, "matches": {freeDbId: ekNum}, "extra": [Exercise...] }
"""
import json, re, subprocess, sys, os

EK = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ek = json.load(open(os.path.join(EK, "exercises.json")))
fx = json.load(open(os.path.join(ROOT, "src/data/exercises.json")))
commit = subprocess.check_output(["git", "-C", EK, "rev-parse", "HEAD"], text=True).strip()
svg_dir = os.path.join(EK, "dist/svg")

MUSCLE = {
    "gluts": "glutes", "hamstring": "hamstrings", "trapezius": "traps", "forearm": "forearms",
    "forerm": "forearms", "lateral deltoid": "shoulders", "rear deltoid": "shoulders",
    "posterior deltoid": "shoulders", "should": "shoulders", "lower abdominals": "abdominals",
    "core": "abdominals", "obliques": "abdominals", "back": "middle back", "upper back": "middle back",
    "neck extensors": "neck", "neck flexors": "neck", "neck side flexors": "neck", "neck": "neck",
    "hip abductors": "abductors", "bicpes": "biceps", "arms": "biceps",
}
VALID = {"chest", "shoulders", "biceps", "triceps", "forearms", "abdominals", "lats", "middle back",
         "lower back", "traps", "neck", "quadriceps", "hamstrings", "glutes", "calves", "adductors", "abductors"}

def muscles(v):
    out = []
    for part in (v if isinstance(v, list) else [v or ""]):
        for m in re.split(r",\s*", part.lower().strip()):
            m = MUSCLE.get(m, m)
            if m in VALID and m not in out:
                out.append(m)
    return out

EQUIP_ORDER = [("barbell", "barbell"), ("dumb", "dumbbell"), ("kettle", "kettlebells"), ("cable", "cable"),
               ("v-bar", "cable"), ("machine", "machine"), ("band", "bands"), ("medicine", "medicine ball"),
               ("ball", "exercise ball"), ("bosu", "exercise ball"), ("plate", "other"), ("body", "body only"),
               ("bar", "body only"), ("bench", "body only")]

def equipment(lst):
    joined = " ".join(lst).lower()
    for k, v in EQUIP_ORDER:
        if k in joined:
            return v
    return "body only"

STOP = {"with", "using", "the", "a", "on", "to", "and", "of"}
def norm(s):
    s = s.lower().replace("'", "").replace("-", " ").replace("_", " ")
    s = re.sub(r"[^a-z ]", " ", s)
    rep = {"dumbbells": "dumbbell", "dumbell": "dumbbell", "flys": "fly", "flyes": "fly", "squats": "squat",
           "lunges": "lunge", "curls": "curl", "rows": "row", "raises": "raise", "presses": "press",
           "pushups": "pushup", "ups": "up", "lifts": "lift", "deadlifts": "deadlift", "extensions": "extension",
           "dips": "dip", "crunches": "crunch", "shrugs": "shrug", "pulldown": "pull down", "pulldowns": "pull down"}
    toks = []
    for t in s.split():
        t = rep.get(t, t)
        toks += t.split()
    toks = ["deadlift" if t == "dead" else t for t in toks]
    toks = [t for t in toks if t not in STOP and t != "lift" or t == "lift" and "deadlift" not in toks]
    return set(toks)

# Hand-checked matches for the key lifts (Everkinetic id_num -> free-exercise-db id)
MANUAL = {
    "0042": "Barbell_Bench_Press_-_Medium_Grip", "0018": "Side_Lateral_Raise", "0061": "Incline_Dumbbell_Press",
    "0059": "Incline_Dumbbell_Bench_With_Palms_Facing_In", "0055": "Dumbbell_Bench_Press",
    "0043": "Barbell_Incline_Bench_Press_-_Medium_Grip", "0054": "Dips_-_Chest_Version", "0077": "Pushups",
    "0087": "Pullups", "0089": "Chin-Up", "0097": "Wide-Grip_Lat_Pulldown", "0099": "Barbell_Deadlift",
    "0118": "Romanian_Deadlift", "0113": "Side_Bridge", "0114": "Barbell_Lunge", "0115": "Dumbbell_Lunges",
    "0117": "Lying_Leg_Curls", "0119": "Seated_Leg_Curl", "0121": "Bodyweight_Walking_Lunge",
    "0122": "Barbell_Full_Squat", "0127": "Leg_Press", "0138": "Front_Barbell_Squat", "0162": "Bench_Dips",
    "0172": "Dips_-_Triceps_Version", "0226": "EZ-Bar_Curl", "0239": "Preacher_Curl", "0012": "Dumbbell_Shoulder_Press",
    "0130": "Dumbbell_Squat", "0298": "Bent_Over_Barbell_Row", "0026": "Reverse_Grip_Bent-Over_Rows",
    "0227": "Hammer_Curls", "0224": "Dumbbell_Bicep_Curl", "0213": "Alternate_Hammer_Curl", "0049": "Close-Grip_Barbell_Bench_Press", "0073": "Pushups_Close_and_Wide_Hand_Positions",
}
# Name look-alikes that show a different movement: keep them as separate exercises.
REJECT = {"0031", "0126", "0184", "0192", "0265", "0128", "0147"}
ids = {e["id"] for e in fx}
bad = [v for v in MANUAL.values() if v not in ids]
if bad:
    sys.exit(f"Unknown manual ids: {bad}")

fx_norm = {e["id"]: norm(e["name"]) for e in fx}
fx_by = {e["id"]: e for e in fx}
matches, extra, review = {}, [], []
taken = set(MANUAL.values())

for e in ek:
    num = e["id_num"]
    if not os.path.exists(os.path.join(svg_dir, f"{num}-relaxation.svg")) or not os.path.exists(os.path.join(svg_dir, f"{num}-tension.svg")):
        continue
    prim = muscles(e.get("primary"))
    eq = equipment(e.get("equipment") or [])
    if num in MANUAL:
        matches[MANUAL[num]] = num
        continue
    t = norm(e["title"])
    best, score = None, 0.0
    for fid, toks in fx_norm.items():
        if fid in taken:
            continue
        s = len(t & toks) / len(t | toks)
        if s > score:
            best, score = fid, s
    f = fx_by.get(best)
    same_muscle = bool(f) and bool(prim) and prim[0] in f["primaryMuscles"]
    same_equip = bool(f) and (f["equipment"] or "other") == eq
    if num not in REJECT and f and (score >= 0.99 or (score >= 0.67 and same_muscle) or (score >= 0.6 and same_muscle and same_equip)):
        matches[best] = num
        taken.add(best)
        review.append((round(score, 2), e["title"], best))
        continue
    if not prim or score >= 0.5:  # too close to an existing exercise: skip rather than duplicate
        continue
    title = e["title"].strip()
    extra.append({
        "id": "ek-" + num + "-" + e["name"],
        "name": title[0].upper() + title[1:],
        "force": None,
        "level": "beginner" if eq == "body only" else "intermediate",
        "mechanic": "compound" if e.get("type") == "compound" else "isolation",
        "equipment": eq,
        "primaryMuscles": prim,
        "secondaryMuscles": [m for m in muscles(e.get("secondary") or []) if m not in prim],
        "instructions": [s.strip() for s in e["steps"] if s.strip()],
        "tips": [s.strip() for s in (e.get("tips") or []) if s.strip()],
        "category": "stretching" if "stretch" in title.lower() else "strength",
        "images": [],
        "illus": num,
    })

json.dump({"commit": commit, "matches": matches, "extra": extra}, open(os.path.join(ROOT, "src/data/illustrations.json"), "w"), indent=1)
print(f"matched {len(matches)}, extra {len(extra)}")
for r in sorted(review)[:60]:
    print(r)
