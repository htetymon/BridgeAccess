# My BridgeAccess Project Story

## Inspiration

This project comes from my own life.

In 2021, there was a military coup in my country. I live in a village. For three months, I had no internet.

To study, I went to offices and cafes with Wi-Fi. But the internet there was often slow. Pages took a long time to open. Many times, I had to leave before I finished my lessons.

Many other students have the same problem. It happens in my country, and it happens all over the world.

- About **2.2 billion people** in the world still have no internet. In villages, only **58%** of people use the internet. In cities, it is **85%** ([ITU Facts and Figures 2025](https://www.itu.int/itu-d/reports/statistics/facts-figures-2025/)).
- About **2 out of 3** school-age children in the world (**1.3 billion** children) have no internet at home. In village homes, it is about **3 out of 4** ([UNICEF and ITU, 2020](https://www.unicef.org/press-releases/two-thirds-worlds-school-age-children-have-no-internet-access-home-new-unicef-itu)).

These students have only a short time online, and their internet is weak. So I wanted to build an app that helps people learn, even when the internet is slow or gone.

## The problem

Most learning on the internet is made for fast, always-on internet. Web pages are big. Videos are even bigger. If the internet stops in the middle, you often lose everything and must start again. And when you go home, you cannot study at all.

So for many students, the problem is not "no lessons." The lessons are there. The problem is that they **cannot get the lessons in the short, slow time they have online**.

## Who it is for

- **Students in villages and small towns** with weak or no internet at home.
- **Students who go to a Wi-Fi place** (a cafe, an office, a library) for a short time and then go home.
- **People who pay for each MB** of mobile data and must use it carefully.
- **People with old or cheap phones** that have little storage.
- **Anyone who wants to share what they know.** They can turn a good article or video into a lesson for others.

## What it does

BridgeAccess is a web app. It turns online articles and YouTube videos into small **learning packages**.

Each package has:

- a short lesson in simple words,
- key ideas,
- a quiz with 5 questions,
- and sometimes a simple picture or diagram.

You download a package once, when you have internet. Then you can study it anywhere, even with no internet at all.

- **Explore:** find packages and download them.
- **Learn:** read the lesson and take the quiz. If you pass, you get a "Learnt" badge.
- **Contribute:** paste a link to an article or a video. You can also add text or up to 3 pictures. The AI makes a new package. Then other people can use it too.

You do not need to sign up. The app works like a normal app on your phone.

Our short message is: **Learn more. Use less. Learn anywhere.**

## Before and after: one example

Think of me in 2021, at a cafe with slow Wi-Fi. I have 20 minutes, and I want to learn one topic from a **10-minute YouTube video**.

**Before (without BridgeAccess):**

- Even at low quality (360p), a 10-minute video uses about **50 MB** of data.
- On slow Wi-Fi, the video stops again and again to load. In 20 minutes, I may not finish it.
- I must stay online for the whole video. When I go home, I have nothing. I cannot watch it again or test myself.

**After (with BridgeAccess):**

- I download the package for the same video. It is about **6–30 KB** of text, and at most about **270 KB** with pictures. Even with pictures, that is almost **200 times smaller** than the video.
- It downloads in seconds. If the Wi-Fi stops, the download keeps the parts it already has. Later, it continues from where it stopped.
- At home, with no internet, I read the lesson, learn the key ideas, and take the 5-question quiz. When I get internet again, my result goes to the server, and I get my "Learnt" badge.

**The same is true for articles.** People read articles in a web browser. The browser loads the whole page: big pictures, ads, and scripts. When the internet is gone, the page is gone too, and there is no quiz to check what you learned. BridgeAccess keeps only the lesson, the key ideas, and the quiz, and saves them on the phone.

In the time I used to spend waiting for one video, I can now download many lessons and study them all at home.

## How we built it

| Part | Tools |
|---|---|
| App (frontend) | React, TypeScript, Vite, PWA |
| Saving on the phone | IndexedDB with Dexie |
| Server (backend) | Spring Boot (Java 21) |
| Database | PostgreSQL on Supabase |
| AI | Google Gemini (only on the server) |
| Reading web pages | jsoup |
| Hosting | Docker on Render (server), Vercel (app) |

First, I made the database. It has nine tables.

Next, I built the server step by step: packages, making packages, quizzes, user data, and sync. Each phone gets a secret ID, so users do not need to sign up. I also limited how many requests one phone can send.

**How a package is made:**

1. A user pastes a link. They can add text or up to 3 pictures.
2. The server reads the page or video and sends it to Gemini.
3. Gemini writes the lesson, the key ideas, and 5 quiz questions.
4. The server checks the answer from Gemini. If something is wrong, it asks one more time.
5. The server saves the package. Now other people can find it and download it.

Making a package takes time. So the server says "OK, I got it" right away, and does the work in the background. If the server is too busy, the package waits and the server tries again later. If a job gets stuck, the server marks it as failed. So no package says "Processing" forever.

**Small packages.** The text of one package is about 30 KB or less. The server makes every picture smaller (about 80 KB) before it saves it. So a package with the most pictures has at most:

$$
3 \times 80\ \text{KB} = 240\ \text{KB of pictures}
$$

That is smaller than one photo from a phone camera.

**Downloads in small parts.** If the internet stops, the app keeps the parts it already has. Later, it continues from where it stopped. A package is "Downloaded" only when every part is saved.

**Offline study.** When the user studies offline, the app saves their actions in a list. When the internet comes back, the app sends the list to the server.

**Quiz math.** Let $s$ be the number of correct answers, and $n$ be the number of questions.

$$
\text{score} = \frac{s}{n} \times 100
$$

Let $p$ be the pass mark. The user passes when:

$$
s \times 100 \ge p \times n
$$

For example, with $n = 5$ questions and a pass mark of $p = 60$, the user needs $s \ge 3$ correct answers.

## Challenges we ran into

- **Sending the same thing twice.** A phone may send the same action again. I made sure this does not make copies or undo progress.
- **Stuck downloads.** If no data comes for 20 seconds, the app stops and tries again. It keeps the data it already has. A slow download that is still moving is not stopped.
- **Bad AI answers.** Sometimes Gemini gave the wrong number of questions or a broken answer. The server checks the AI's answers and tries once more. If it still fails, the user sees a clear message.
- **Unsafe links.** The server opens links from users. Someone could use this to reach private addresses. So the server blocks private addresses. It also checks every page a link sends it to.
- **Slow pages.** The Contribute page took too long to open. A slow page is even worse on slow internet. To fix this, the app now wakes up the sleeping server as soon as the page opens. It also shows the list saved on the phone while the new list loads.
- **Small screen bugs.** The "Learnt" badge looked different on some screens. "Continue Learning" opened the wrong page. One picture did not load. Each fix was small, but each one was important.

## Accomplishments that we're proud of

- **It really works offline.** After you download a package, you can read the lesson and take the quiz with no internet.
- **Packages are very small.** Most packages are smaller than one phone photo. This is good for people who pay for each MB of data.
- **Downloads do not start again from zero.** If the internet stops, the app continues from where it stopped.
- **Progress is never lost.** Quiz results made offline go to the server later, with no copies and no lost work.
- **Anyone can add a package.** A user only needs one link. The AI does the rest in a few moments.
- **No sign-up.** People can start to learn right away.
- **It is live.** The app and the server are online, and people can use them now.
- **It is for people like me.** I built the app that I needed in 2021.

## What we learned

- **Offline comes first.** Most apps ask the server for data every time. In my app, the phone is the main place for data. The app saves lessons, progress, and quiz answers on the phone with IndexedDB (and Dexie). It only uses the internet when it can.
- **Every KB matters.** When the internet is slow or costs money, a big picture or a big file makes the app hard to use. I learned to check the size of everything I send.
- **Check the phone's work.** The phone marks the quiz. Then the server marks it again. The server decides if the user gets the "Learnt" badge.
- **Check the AI's work.** AI can make mistakes. I learned to give it clear rules and to check every answer. For example, there must be 5 questions, and each question must have one right answer. I also tell it to use only facts from the article or video.
- **Try again in a smart way.** If a download fails, trying again right away often fails again. So the app waits a little longer after each failed try.
- **Keep the server safe.** The app can read a web link. But it only opens public websites. It does not open private or hidden addresses. (This is called SSRF protection.)

## What's next for BridgeAccess

- **Audio lessons**, for people who like to listen.
- **Many users on one phone**, so a family can share one phone.
- **Better checks for packages** that people make, so every lesson is good and correct.
- **More languages**, so more people can learn in their own language.
- **Test with real users** in villages with slow internet, and make the app better from what they say.
