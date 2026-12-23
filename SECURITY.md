# Security

This page says what ALTHIVO protects, how it does it, and what it cannot do.

## What protects you

**On your computer**
- The local server answers only the ALTHIVO window. Other websites and other programs' pages are refused.
- Pages run under a strict content policy and cannot load code from the internet.
- Teammates work only inside a folder you choose. They cannot leave it, open key or password files, or follow links out of it.
- Replaced and deleted files go to the Trash. Teammates ask before they replace, move or delete.
- Every teammate's browser is separate. It cannot reach your home network or this computer, never types passwords, card numbers or codes, and asks before it sends, buys, posts or deletes.
- Downloads are checked against a fingerprint written in `althivo.json`.

**Your account**
- Sign-in is run by Supabase. ALTHIVO never stores your password.
- Two-step sign-in is available to everyone and required for the admin panel.
- The database gives out nothing directly. Every request goes through a function that checks who is asking, and limits how often.
- An access code works on one device at a time.

**Server mode**
- It is off until you turn it on. A phone needs a code that works once, for 10 minutes. It works on your own Wi-Fi only, without encryption, so use it on a network you trust.

**What teammates may say**
- Requests for weapons, malware, illegal drugs, other crimes and anything sexual about minors are refused before a model sees them. Repeated attempts pause the chat for 15 minutes.
- The rules for each age group are added to every chat and cannot be edited in the app.

## What it cannot do

- **No app is completely safe.** Filters miss things, and AI models can be tricked.
- **The source code is public.** Someone can change their own copy, so checks that run on a person's own computer can be removed there. Accounts, codes and the admin panel are checked by the database, which a changed copy cannot get around.
- **ALTHIVO cannot switch off copies that never connect to the internet.**

## Report a problem

Please do not open a public issue for a security problem. Write to **Support** inside the app instead. The message goes straight to the people who run ALTHIVO.
