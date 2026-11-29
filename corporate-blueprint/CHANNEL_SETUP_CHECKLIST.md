# YouTube Studio setup: what the owner needs to do (about 15 minutes)

## STATUS (scheduled runs read this before publishing)
- [x] Auto-publish rule (owner, 29 Nov 2026): QC ≥85 with no blocking issue publishes automatically; below 85 waits for "انشر"
- [x] Kids scheduled tasks paused (28 Nov 2026)
- [x] Channel audience default set to "Not made for kids" (owner confirmed "Done", 29 Nov 2026)
- [x] Name changed to Corporate Blueprint, handle @corporateblueprinttv (verified with vidiq_user_channels, 29 Nov 2026); logo, banner, description and keywords set per the owner
- [x] 7 kids Shorts set to Private (public video count is 0 as of 29 Nov 2026) (owner, in Studio; vidIQ can't see these videos: `user_videos` returned an empty list and `update_video` returned "Video not found", 28 Nov 2026)
- CB001: approved by the owner on 28 Nov 2026 ("I approve you to complete all tasks"). The vidIQ draft is 92dea5a4-836a-4f8c-aab9-33837c388186, **scheduled 29 Nov 2026**: https://www.youtube.com/watch?v=efBeXjagthA, private until Mon 30 Nov 19:00 Jerusalem.


This session has no browser access to YouTube Studio, and vidIQ cannot change channel-level settings, so these steps need you. All the files are in `corporate-blueprint/brand/` (logo.png, banner.jpg, watermark.png).

## 1. Customization → Profile (studio.youtube.com)
- **Name:** Corporate Blueprint
- **Handle:** try @corporateblueprint, then @corporateblueprinttv, then @thecorporateblueprint. Note: you can change a handle twice in 14 days, and the old @suhailandfriends is released.
- **Picture:** brand/logo.png
- **Banner:** brand/banner.jpg
- **Watermark:** brand/watermark.png, display "Entire video"
- **Description:**
  > Corporate Blueprint shows how the world's most powerful businesses really work: the hidden mechanisms behind brands you use every day. Why Costco's hot dog never gets more expensive. Why McDonald's is really a landlord. How one Dutch company makes the machines every chipmaker needs.
  >
  > Short, cinematic, carefully sourced documentaries on corporate strategy, business history, the rise and fall of famous companies, and the economics hiding in plain sight. Every figure is dated and sourced in the description.
  >
  > New Shorts daily · long-form documentaries weekly. Educational content — not financial advice.
- **Links:** none for now.

## 2. Settings → Channel
- **Keywords:** `business documentary, how companies make money, business explained, corporate strategy, company history, rise and fall, business model, business case study, economics explained, business shorts`
- **Country:** your actual country of residence. Don't change it to target viewers.
- **Advanced settings → Audience:** "No, set this channel as not made for kids". This is the channel default for **new** uploads. Leave each old kids video as it is (Made for Kids).

## 3. Settings → Upload defaults
- Visibility: Private, so nothing goes public by accident (vidIQ sets public plus the schedule per video).
- Category: Education.
- Video language and title/description language: English.
- Description template: `Sources:` · `Educational content — not financial advice.`
- Altered content: "No". Our animation is stylised; tick "Yes" for any video that ever includes a realistic synthetic person or event.

## 4. The 7 kids Shorts: recommendation is to make them Private (not delete)
**What happens if they go Private:**
- They disappear from the channel page, the feeds and search. Their ~21 views stop growing.
- Nothing is lost. Views, the Made-for-Kids flag and the files stay, and you can switch them back to Public at any time.
- The 4 subscribers stay.
- New English viewers won't land on Arabic preschool videos, and YouTube's recommendation system stops mixing the two audiences.

**What happens if you leave them public:** the channel looks inconsistent to new viewers ("Arabic kids cartoons?") and the audience signals stay mixed. With only 7 videos and ~21 views, there is no upside to keeping them public.

I can do this for you through vidIQ (privacy only; nothing is deleted) if you reply **"make the kids videos private"**.

## 5. Layout (after 3+ videos)
- Customization → Layout: For returning subscribers, Shorts first; later, a "Start here" long-form video once one exists.
- Featured sections: Shorts; playlist "How They Really Make Money" (corporate secrets); playlist "Rise & Fall". I'll create the playlists' contents as videos come in. Playlists themselves must be created in Studio.
- Channel trailer: after long-form #1 (a 45–60 s cut-down with new narration, not a compilation).
