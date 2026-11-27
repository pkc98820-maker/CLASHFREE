# CLASHFREE — Manshi's Pink Edition 🎀

A frontend-only smart exam timetable generator built with HTML, CSS and JavaScript.

## Run
Open `index.html` in a modern browser. No server or installation is required.

## Features
- Coquette / soft-pink interface with heart accents and bow details
- Student, subject and registration management (add, edit, delete)
- Conflict graph built from shared student registrations
- Graph-colouring timetable generation using backtracking
- Manual exam creation and editing (date, time, room and slot)
- Timetable CSV export
- Browser localStorage persistence
- Responsive layout

## Algorithm
Each subject is a vertex. Two subjects are connected when at least one student is registered in both. The scheduler assigns colours (exam slots) using backtracking, selecting a high-degree unassigned vertex first. Adjacent vertices cannot share a colour.

## Important scope note
This is a frontend-only academic prototype. Data is stored in the current browser's localStorage; it is not shared between devices and there is no server/database. Generated dates are sample dates and can be edited manually. Room allocation is manual/default, not an optimisation constraint.

Made with love for Manshi ♡
