# Tea pest guide

An Android app, in development, that helps people on tea estates in North East India look up pests and diseases. It works without internet.

**The problem.** The guidance exists, but it is spread across long documents, and people in the field may know a pest only by a local name or an uncertain spelling. The app turns a typed name into short, plain guidance with pictures.

**How I approached it**

- It works offline, because signal on an estate can't be relied on.
- It accepts spelling mistakes and several names for the same pest.
- Advice comes only from checked sources, and experts will review it before field use.

**Status:** working prototype, not yet used in the field. Content and app code are kept private until experts have reviewed them.

## Script here

`search.js` is the name search: plain JavaScript, no libraries. `demo.js` runs it on invented names. It needs Node.js.

```
node demo.js
```

## About this repository

The full project is private. This repository shows what it does and a few small pieces of it. I can walk through the full system in an interview: [Soinik Ghosh](https://soinikghosh9.github.io/personal-website/).

Copyright Soinik Ghosh. All rights reserved. Shared for reading and evaluation.
