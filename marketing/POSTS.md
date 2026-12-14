# Organic Facebook + Instagram posts

Ten posts, written once and published to both platforms. Images are in `marketing/posts/` (1080 x 1350, the
4:5 portrait size that fits both feeds). Rebuild after editing copy with `node marketing/build-posts.js`.
The ban-line image (`marketing/ads/ad-a-global.png`) and the six carousel cards
(`marketing/ads/ad-b-card-1.png` to `-6.png`) are reused from the ad pack.

## How to post to both at once
Use **Meta Business Suite** (free, business.facebook.com): one composer publishes to the Facebook Page and
the linked Instagram account together, and lets you **schedule** posts ahead. Tick both, add the image,
paste the caption. Tweak the caption per platform using the two versions below.

- **Facebook** captions can include a clickable link. Use the tagged link with the post's `utm_content`.
- **Instagram** captions cannot hold clickable links. Say "Link in bio" and keep the bio link set to
  `https://digitalwellbeingscore.app/?utm_source=instagram&utm_medium=bio&utm_campaign=organic`.
- Instagram's grid crops 4:5 images a little at the top and bottom. The key content sits in the middle, so it is fine.
- Add the alt text to each image (Business Suite has an alt-text field). It helps accessibility and reach.

Facebook short links: `digitalwellbeingscore.app/fb1` to `/fb10` (number = post number). Each redirects to the tagged link;
the targets are in `netlify.toml`.

## Suggested schedule (about three a week, over three weeks)
| # | Post | Image | Why here |
|---|---|---|---|
| 1 | Founder: the low point | `posts/post-01-founder-dark.png` | Trust first: who is behind this |
| 2 | They're banning it for kids | `ads/ad-a-global.png` | The curiosity hook |
| 3 | Quick win: sleep | `posts/post-03-quick-win-sleep.png` | Free value, shareable |
| 4 | How it works | `posts/post-08-how-it-works.png` | Explains the offer in 4 lines |
| 5 | Which archetype are you? (carousel) | `ads/ad-b-card-1..6.png` | Playful, most shareable |
| 6 | Where does your phone sleep? | `posts/post-07-question.png` | Invites comments |
| 7 | Quick win: calm | `posts/post-04-quick-win-focus.png` | Free value |
| 8 | What actually worked | `posts/post-02-what-worked.png` | The turn: pairs with post 1 |
| 9 | Quick win: connection | `posts/post-05-quick-win-people.png` | Free value |
| 10 | Quick win: attention | `posts/post-06-quick-win-attention.png` | Free value |

## Copy
Hashtags go in the Instagram caption (or as the first comment). Keep them to this short set so it does not
look spammy: `#digitalwellbeing #screentime #doomscrolling #digitalminimalism #digitaldetox #focus`

### 1. Founder: the low point (`post-01-founder-dark`) POSTED
**Facebook:** 2am. Not working. Not sleeping. Just scrolling.
That was me. I told myself I was getting ahead: a few extra emails after dinner, a little more research before
bed. Then I hit burnout, and the phone stopped being a tool for work.
Naming the habit is where my change started, so I built the Digital Wellbeing Score. 15 questions, about 3 minutes, free.
digitalwellbeingscore.app/fb1

**Instagram:** same text, ending "Link in bio." plus hashtags.
**Alt text:** A man's face lit purple by his phone screen in a dark room.

### 2. They're banning it for kids (`ad-a-global`)
**Facebook:** Some countries are banning social media for under-16s. Fair enough. But what's it doing to the rest of us?
15 questions. 3 minutes. Find your digital archetype. digitalwellbeingscore.app/fb2
**Instagram:** same, "Link in bio.", hashtags.
**Alt text:** Text reading "They're banning it for kids. What's it doing to us?" beside a robot with spiral eyes holding a tablet.

### 3. Quick win: sleep (`post-03-quick-win-sleep`) POSTED
**Facebook:** Quick win: charge your phone outside the bedroom tonight. Or at least across the room.
It's a change many of us know we should make, which is exactly why it's worth doing first. Where does yours sleep?
Take the 3-minute scorecard to see how the rest of your habits stack up. digitalwellbeingscore.app/fb3
**Instagram:** same, "Link in bio.", hashtags.
**Alt text:** Text reading "Charge your phone outside the bedroom tonight" beside a tired red robot.

### 4. How it works (`post-08-how-it-works`) POSTED
**Facebook:** 15 questions. 5 archetypes. 4 pillars. 3 minutes.
The Digital Wellbeing Score shows what your everyday habits say about you, and gives you one small thing to try
first. It's free, and it's a tool for reflection, not a diagnosis. digitalwellbeingscore.app/fb4
**Instagram:** same, "Link in bio.", hashtags.
**Alt text:** The five archetype robots in a row, from red and tired to purple and calm.

### 5. Which archetype are you? (carousel, `ad-b-card-1..6`) POSTED
**Facebook:** From Zombie Clickslave to Digital Sovereign: where do you land?
Swipe to meet all five archetypes, then find yours in 3 minutes. digitalwellbeingscore.app/fb5
**Instagram:** same, "Link in bio.", hashtags.
**Alt text (card 1):** "Which digital archetype are you?" with five robot characters.

### 6. Where does your phone sleep? (`post-07-question`) SCHEDULED
**Facebook:** Where does your phone sleep at night? Tell us your letter, A to E. No judgment. We've been the "A" ourselves.
It's question 2 of 15 in the scorecard. digitalwellbeingscore.app/fb6
**Instagram:** same, "Link in bio.", hashtags.
**Alt text:** Five multiple-choice answers, A to E, about where your phone sleeps at night.

### 7. Quick win: calm (`post-04-quick-win-focus`) SCHEDULED
**Facebook:** Quick win: turn off every notification except messages from real people.
Then notice how often you reach for the phone anyway. That reach is the habit underneath. digitalwellbeingscore.app/fb7
**Instagram:** same, "Link in bio.", hashtags.
**Alt text:** Text reading "Turn off every notification except real people" beside a robot juggling a phone, envelopes and a thumbs-up.

### 8. What actually worked (`post-02-what-worked`) SCHEDULED
**Facebook:** Willpower didn't work for me. I tried just putting the phone away, but every call or alarm put it
back in my hand.
What helped was making the boundary harder to negotiate: strict time limits, the phone off, alarms disabled when
I needed real rest, and asking my family to help me. Today I still use technology every day, but I'm more often in control.
That's the thinking behind the scorecard. digitalwellbeingscore.app/fb8
**Instagram:** same, "Link in bio.", hashtags.
**Alt text:** A smiling man in glasses, a suit jacket and a pink tie.

### 9. Quick win: connection (`post-05-quick-win-people`) SCHEDULED
**Facebook:** Quick win: make one meal a day device-free. Not face-down on the table, but out of sight.
Notice what the conversation is like. digitalwellbeingscore.app/fb9
**Instagram:** same, "Link in bio.", hashtags.
**Alt text:** Text reading "One meal a day. Phone out of sight." beside a blue robot stacking blocks.

### 10. Quick win: attention (`post-06-quick-win-attention`) SCHEDULED
**Facebook:** Quick win: check email at two or three set times a day, and close it in between.
Batching alone gives your attention long, uninterrupted stretches back. digitalwellbeingscore.app/fb10
**Instagram:** same, "Link in bio.", hashtags.
**Alt text:** Text reading "Check email at two or three set times" beside a calm purple robot meditating.

## Replying to comments and messages
People may share personal struggles in comments. You are not a counselling service (and the Page's auto-reply
says so). A short reply that is kind and clear:
> Thanks for sharing that. We can't offer personal advice, but a health professional can help if it's weighing on you.
For feedback or product questions, reply normally. For "I can't open my report" type problems, point to
`digitalwellbeingscore.app/help` or `hello@digitalwellbeingscore.app`.

## Boosting later
A boost is a paid ad, so Meta's ad review applies (see `MARKETING_RESEARCH.md`: avoid copy that asserts a personal
attribute or health condition, and watch the "social issues" category on the ban post).
- **Best candidates, once a post has proven itself organically:** #5 the archetype carousel, #1 the founder post,
  and #2 the ban post.
- **Settings:** goal "Get more website visitors" (link clicks), the same four countries as the ad plan
  (Australia, NZ, Canada, UK), ages 25-54, a small daily budget for a few days. The budget and decision rules in
  `marketing/AD_PACK.md` still apply.
- **Do not boost** the quick-win posts first; they are free-value posts that work as organic reach.
- Wait until the site, emails and key rotation are finished and the test lead is deleted.
