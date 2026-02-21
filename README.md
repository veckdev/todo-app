# To-Do App

A minimalist and clean task management application built with **Vanilla JavaScript**, featuring persistent state using `localStorage` and a clean design system.

---

## Overview

This project demonstrates core front-end development fundamentals including DOM manipulation, state management, event handling, and client-side persistence — all implemented without frameworks.

---

## Features

- Add new tasks
- Remove tasks
- Mark tasks as completed
- Filter tasks (All / Pending / Completed)
- Persistent data using `localStorage`
- Responsive layout

---

## Tech Stack

- HTML5
- CSS3 (custom design system)
- Vanilla JavaScript (ES6+)
- Browser `localStorage`
- Google Fonts (Google Sans + Google Sans Code)

No external libraries or frameworks were used.

---

## Architecture

The application follows a simple state-driven rendering pattern:

- Tasks are stored in memory as an array of objects
- State is synchronized with `localStorage`
- UI is dynamically re-rendered after every state change
- Filtering is handled through array methods (`filter`, `map`)
- Event listeners manage user interactions

Each task object follows this structure:

```js
{
  id: string,
  text: string,
  completed: boolean
}