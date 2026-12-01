# Tunisian script: changelog

Rule of this file: every change to the skill is one entry with **what**, **purpose** (why Wassim wants it) and **date**. The Director asks Wassim "what is the purpose, why?" before adding any change he requests. Newer entries beat older ones. The writer reads this before every script.

## 2026-11-18, #1: Create the skill, 100% Tunisian dialect
- **What:** all scripts, hooks and on-screen text are in pure Tunisian dialect (Arabic letters, Latin tech words). Not Egyptian, Gulf, Levantine or textbook Arabic. Every script must be engaging.
- **Purpose (Wassim):** the first scripts "used some kind of Arabic mixed with an Egyptian / Middle Eastern accent". His audience is Tunisian and must feel the script is how they talk; a foreign accent kills trust and engagement.
- **Also recorded:** past complaint that scripts felt repetitive, boring, slow to the point (see `script-craft.md` rules in the skill, section 2).
- **Open:** the Tunisian word lists in SKILL.md are Claude's starter. Wassim corrects them; each correction becomes an entry here.

## 2026-11-19, #2: Explain every beat, bridge every beat, proof and numbers
- **What:** each beat says what the thing is, why it matters and what happens without it, then hands over with a real connector («أما»، «مالا»، a question like «مالا شنوّة تعمل؟»). Length grows to what the explanation needs (up to 90-120 s). Use sourced numbers (attributed, source card) and a live proof per beat. Compose directly in Tunisian rhythm, never translate from English. Put an English version under each beat in a separate section, for Wassim to read only. Word: «شعّل» rejected; use «خدّم» / «خدّام».
- **Purpose (Wassim):** v1 of the Claude Code safety script was "not clear, explains nothing, no links between beats", and sounded translated. He needs to understand and check every line, and his audience needs proof.

## 2026-11-22, #3: One story, one running example, no feature lists
- **What:** a tool reel is one story with one running example (e.g. "your pricing cards") carried from hook to loop line, every line leading to the next. Say each idea in plain words first, then the tool's name. At most 1-2 numbers in the whole script, each inside a line that explains it. No list of features, file names or internal terms (init, PRODUCT.md, playbook, P0-P3); if a feature needs 2 lines to explain, cut it. Do not repeat the same tech word line after line. Before saving, re-read as a viewer who never heard of the tool.
- **Purpose (Wassim):** Impeccable v2 was "not clear, the lines are not linked, 24 command, command whatever, I don't understand that": a feature dump the viewer cannot follow. Entry #2 (bridge every beat) was not enough on its own.

## 2026-11-22, #4: A talking guide, not a script
- **What:** the writer no longer writes lines to read. It delivers a talking guide (SKILL.md section 3): the one idea and running example; 3-5 hook angles, each with the three hook steps as ideas and 2-3 Darija openers to choose from; the beats in order, each with the idea, the example, how it links to the next («أما» / «يعني» with the phrase to try) and 1-3 suggested Darija phrases; the ending that echoes the hook and the CTA; a Kallaway checklist for the video; then English Notes for the editor. Hooks are angles and example phrases too, not fixed lines. A starter bank of linking phrases is in SKILL.md section 4. Replaces #2's English version under each beat (the guide's Notes carry it).
- **Purpose (Wassim):** to sound natural on camera. Reading a script word for word sounds stiff; he talks in his own words and needs the plan, the links and good phrases, not lines.

## 2026-11-29, #5: Explain every tech word the first time, or drop it
- **What:** every tech word in a guide (CLAUDE.md, token, session, a flag or a file setting) gets a plain-Darija meaning the first time Wassim says it; the guide lists these at the top. Any term that needs more than one plain line (e.g. @imports, frontmatter, context) is cut. Explain the core thing first (what the file is, why it costs) before any step.
- **Purpose (Wassim):** the path-rules guide v1 used "@imports" unexplained: "I don't know what @imports are, so my viewers won't either." It sharpens #3 (no internal terms), which was not enough on its own.

## 2026-12-01, #6: Right to left, and no foreign words in Arabic letters
- **What:** (a) Darija text in a guide is wrapped in `<div dir="rtl">` so it reads right to left; English Notes stay outside. (b) French and English words always stay in Latin letters, never spelled in Arabic: client (not كليان), commande (not كوموند), vidéo, code, lien, capot. French is fine. Arabic article in front is fine: «الـ client».
- **Purpose (Wassim):** "some I can't read". Left-to-right Arabic is hard to read, and foreign words in Arabic letters (كليان، كوموند) are unreadable to him and look wrong.

## 2026-12-01, #7: Every line starts in Arabic; Arabic carries the sentence
- **What:** every Darija line, bullet, label and title starts with an Arabic word, never a Latin one (a line that starts in Latin displays left to right and comes out scrambled, on YouTube titles too). The Arabic sentence carries the structure: explain in plain Darija first, then slot the Latin word in as a noun, e.g. «العقل اللي يخمّم اسمو الـ model، وفما برشا منهم: ChatGPT، Gemini، Claude», never «ChatGPT و Claude و Gemini هوما models». Labels in the guide are Arabic: البداية / «أما» / الصدمة / جمل تبدا بيها / رجّع الانتباه / الدعوة (not Context, Snapback, Openers, re-hook, CTA). The glossary at the top is written the same way: «[plain meaning] اسمو الـ X». Check before saving: no line inside the RTL block whose first letter is Latin.
- **Purpose (Wassim):** "when there's a French or English word with Arabic, the phrase structure gets messed up. I can't get a meaning out of it." Lines like «ChatGPT و Claude و Gemini هوما models» were unreadable to him.

