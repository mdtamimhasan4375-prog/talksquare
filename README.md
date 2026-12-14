# TalkSquare — Community Forum

A complete, realistic forum website: eight categories with real photography, 24 seeded discussion threads with replies and marked solutions, prefixes (Question / Discussion / Guide / Showcase / Announcement), search, filters and sorting, member directory and profiles with reputation and badges, and a full account system.

## Working systems (front-end, localStorage)
- Sign up / sign in / forgot password (passwords stored only as a salted-style hash in the browser, never sent anywhere)
- Start threads (with draft saving), reply to threads, like posts, mark solutions on your own questions
- Bookmarks, watched threads, notifications, following members
- Personal dashboard: my threads, my replies, bookmarks, watched, notifications, profile & preference settings
- Global search across threads, tags and members; category search; FAQ search
- Dark/light theme, phone-responsive layout, form validation and toast notifications

## Structure
Static HTML/CSS/JS, GitHub Pages compatible. Pages: index, forums, forum, thread, new-thread, members, member, search, dashboard, login, signup, forgot, about, contact, faq, guidelines. Shared logic in `app.js`, content in `data.js`, photographs in `images/` (see `images/SOURCES.md`).
