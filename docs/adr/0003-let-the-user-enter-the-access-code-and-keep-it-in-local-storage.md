---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Let the user enter the access code and keep it in local storage

## Context and Problem Statement

Each question to the server costs money, because the server calls the Claude API. The server
therefore needs an access code in the header `X-Access-Code`. The client is a static site on GitHub
Pages. How does the client get the access code? See
[RFC-0001](../rfc/0001-structure-of-the-first-milestone.md).

## Decision Drivers

- The case has a fixed time limit. The demo is on 22 December 2026.
- A static site cannot keep a secret. Each visitor can read the code of the site.
- The user must not enter the code again after each reload.
- The owner must be able to change the code without a new build of the client.

## Considered Options

- A field for the access code, with the code in `localStorage`
- A field for the access code, with the code in `sessionStorage`
- A field for the access code, with the code only in memory
- The access code in the build of the client
- A login on the server with a session cookie

## Decision Outcome

Chosen option: "A field for the access code, with the code in `localStorage`", because it needs no
server change and fits in the time limit. The code also stays after a reload.

A login on the server is the better solution. It is the next step after the demo.

### Consequences

- Good, because the user enters the code one time in each browser.
- Good, because the owner can change the code on the server. The client then asks for the new code
  after a 401 (#12).
- Bad, because each script on the page can read `localStorage`. The app loads no scripts of other
  parties, and Angular escapes the values in the templates.
- Bad, because the code stays in the browser until the user changes it.

## Pros and Cons of the Options

### A field for the access code, with the code in `localStorage`

- Good, because it needs only client code.
- Good, because the code stays after a reload and in each new tab.
- Bad, because a script on the page can read the code.

### A field for the access code, with the code in `sessionStorage`

- Good, because the browser removes the code when the user closes the tab.
- Bad, because the user enters the code again in each new tab.
- Bad, because a script on the page can also read the code.

### A field for the access code, with the code only in memory

- Good, because no storage keeps the code.
- Bad, because the user enters the code again after each reload.

### The access code in the build of the client

- Good, because the user enters nothing.
- Bad, because each visitor can read the code in the JavaScript of the site.
- Bad, because a new code needs a new build.

### A login on the server with a session cookie

- Good, because an `HttpOnly` cookie is not readable by scripts.
- Good, because the server can end a session.
- Bad, because the server needs users, a login and CSRF protection. This does not fit in the time
  limit.
