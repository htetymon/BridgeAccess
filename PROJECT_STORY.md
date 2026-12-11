# Project Story

## What Inspired Me

This project comes from my own experience.

In 2021, there was a military coup in my country. I live in a rural area, and during that difficult time, I had no internet access for three months.

To keep studying, I had to go to offices and cafes that had Wi-Fi. But even there, the connection was often slow and unstable. Pages took a long time to load, and many times I could not finish what I needed to study before I had to leave.

I know that many students face the same problem, not only in my country but in many places around the world. Their time online is short, and their connection is weak. This is what inspired me to build this project: a way to help people learn even when the internet is slow or not always available.

## What It Does

BridgeAccess is a web app that turns online articles and YouTube videos into small **learning packages**. Each package has a short lesson, key concepts, a quiz, and sometimes a simple diagram. You download a package once, when you have internet, and then you can study it anywhere, even with no connection at all.

The tagline is: **Learn more. Use less. Learn anywhere.**

## How I Built It

I split the project into two parts: a backend and a frontend.

**Backend (server):**

- I used **Java 21** and **Spring Boot** to build the API.
- I stored the data in a **PostgreSQL** database on **Supabase**.
- I used **Google Gemini** to read the article or video and write the lesson, key concepts and quiz in simple words.
- I used **jsoup** to read web pages when the user gives only a link.
- I put the server in a **Docker** container and deployed it on **Render**.

**Frontend (app):**

- I used **React** and **TypeScript**, built with **Vite**.
- I made it a **Progressive Web App (PWA)**, so people can install it on their phone like a normal app.
- I used a **service worker** so the app opens even when there is no internet.
- I used **IndexedDB** (with Dexie) to save packages, progress and quiz results on the phone.
- I deployed the frontend on **Vercel**.

**How a package is made:**

1. A user pastes a link to an article or a YouTube video, and can add text or up to 3 images.
2. The server reads the content and sends it to Gemini.
3. Gemini writes the lesson, key concepts and exactly 5 quiz questions.
4. The server checks the result. If something is wrong, it tries once more.
5. The package is saved, and other learners can now find it and download it.

I also kept the packages very small. Every image is changed to the WebP format and made about 80 KB or less. So a package with the most images has at most:

$$
3 \times 80\ \text{KB} = 240\ \text{KB of images}
$$

The text is only a few kilobytes, so most packages are much smaller than one photo from a phone camera.

## What I Learned

- **Offline-first is a different way of thinking.** Normally, an app asks the server for data every time. In an offline-first app, the phone is the main place for data, and the server is only used when the internet comes back. I learned how to use service workers, IndexedDB and background sync to make this work.
- **Every kilobyte matters.** When data is slow or costs money, a big image or a large library makes the app hard to use. I learned to check the size of everything I send.
- **How to work with AI in a safe way.** AI can make mistakes, or even make up facts. I learned to give it clear rules, to check its answers (for example, that there are exactly 5 questions and each has one correct answer), and to tell it to use only facts from the original source.
- **How to retry in a smart way.** If a download fails, trying again at once often fails again. I learned to use *exponential backoff with jitter*. After failed try number $n$, the app waits a random time:

$$
t_n = r \cdot \min\left(8000,\ 500 \cdot 2^{\,n-1}\right)\ \text{ms}, \qquad r \sim \text{Uniform}(0, 1)
$$

So the wait grows like 0.5 s, 1 s, 2 s, 4 s, but never more than 8 s. The random part $r$ stops many phones from trying again at the same moment.

- **Security.** Because the server opens links that users send, someone could try to make it open private addresses inside our network. I learned about this attack (called SSRF) and added protection against it.

## Challenges I Faced

- **Downloads that got stuck.** On a weak connection, a download could stop in the middle and never finish. I changed the download system so it saves each part, tries again by itself, and continues from where it stopped. A package only counts as "downloaded" when every part is saved.
- **Reading YouTube videos.** Many videos have no transcript, and YouTube links come in many forms. I had to handle the different link formats and let the AI watch the video directly when there was no transcript.
- **AI answers in the wrong shape.** Sometimes Gemini returned the wrong number of questions or a broken format. I added checks and one automatic retry, and if it still fails, the user sees a clear message and a Retry button.
- **Jobs that never finished.** Creating a package takes time, so it runs in the background. Sometimes a job stopped and the package stayed "Processing" forever. I built a small checker that finds these stuck jobs and marks them as failed, so the user can try again.
- **Keeping data the same on all screens.** The "Learnt" badge and progress sometimes showed different values on different screens. I had to make sure every screen reads from the same saved data.
- **Slow loading.** The Contribute page took too long to load. I found the slow part and fixed it, because a slow page is even worse on a slow connection.
- **Free hosting limits.** The free database goes to sleep when nobody uses it. I added a small "keep alive" task so it stays ready for learners.
- **Little time.** I planned the first version as a 9-day project, so I had to choose carefully what to build first and what to leave for later.

## What's Next

- Audio lessons for learners who prefer listening.
- Local profiles, so several people can share one phone.
- Better tools to check the quality of community packages.
