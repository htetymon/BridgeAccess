# Does BridgeAccess Meet the Judging Criteria?

Mostly yes. The app is strong on the first two criteria. The weak spot is the write-up: two criteria ask for things you can show (testing evidence, credits, limitations), and `PROJECT_STORY.md` doesn't have them yet. These are estimates from reading the code and docs, not official scores.

| Criterion | My guess | Why |
|---|---|---|
| Problem and improvement | 4 | The 2021 story and the ITU/UNICEF numbers explain the obstacle well. Downloads that continue where they stopped and offline study show real limits. What's missing is a measured before and after. |
| Learning Value | 4 | There is a clear learning task: lesson, key ideas, 5-question quiz, review answers, "Learnt" badge. The AI writes from the source only, and the server checks the answers. The story doesn't claim better outcomes, which is good. |
| Inclusive Experience | 3, could be 4 | The code makes many good choices (see below), but there is no testing evidence written down. There is no audio or other format yet. |
| Working Prototype & Explanation | 3, could be 4–5 | It is live, works offline, and has tests: 215 in the app and 39 test files on the server. But the story doesn't say what was built during the event, who to credit, or what the limits are. The judges ask for all three by name. |

## Good choices already in the code (Inclusive Experience)

- Colours meet the WCAG AA contrast rule, and buttons and links are at least 44px.
- Controls have labels, and there are screen-reader messages.
- You can use a keyboard: focus is always visible.
- Animations stop when a user's device asks for less motion.
- It uses the phone's own fonts (nothing extra to download), splits pages into small files, and keeps packages small.
- It has dark mode, and the layout works on phones, tablets and desktops.

## To raise the scores, add these to `PROJECT_STORY.md`

1. **A real before and after.** For example: "the original article page is X MB; the package is 7 KB." Package sizes are real (6–127 KB on the live site), but the original pages still need to be measured.
2. **Testing evidence.** Write down what was really tested, and only that. The PRD plans a test on throttled internet and a real old phone. If it was done, write the results. Ideas: Chrome DevTools "Slow 3G" plus offline mode, keyboard only, a screen reader, a Lighthouse accessibility score.
3. **Event contributions.** Say what was built during the event.
4. **Credits.** Google Gemini, Supabase, Render, Vercel, the main libraries (React, Spring Boot, Dexie, jsoup), ITU and UNICEF, and the authors of the articles and videos in the packages.
5. **A limitations section.** For example:
   - The app is in English only.
   - There is no audio yet.
   - AI lessons can still have mistakes.
   - The free server sleeps, so the first visit can take up to a minute.
   - It has not been tested with real learners yet.
6. **A short demo** that follows one learner: go offline, open a downloaded package, take the quiz, come back online, and watch it sync.
