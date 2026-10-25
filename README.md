# The Reading Room — Smart Library Management System

A redesigned React frontend for a library catalog and borrowing workflow. The UI uses a dark charcoal palette, muted gold accents, book imagery, responsive layouts, and local browser persistence.

## Features in this version

- Charcoal-and-gold responsive UI with a library-photo sign-in screen
- Demo role selection for Admin, Librarian, and Member
- Catalog search across title, author, ISBN, and category
- Alphabetical sorting by title or author, plus publication-year sorting
- Category filtering and book availability indicators
- Admin/Librarian book creation, editing, and deletion
- Borrow and return flows with 14-day due dates and loan history
- Inventory counts updated when books are borrowed or returned
- Active, overdue, and returned loan states
- Local Storage persistence for catalog, loan records, and demo session

## Run locally

Requires Node.js and npm.

```bash
npm install
npm start
```

Open the local address printed by Create React App (usually `http://localhost:3000`).

## Demo roles

On the welcome screen, enter any display name and select a role. No password is required in this prototype.

- **Member:** browse and borrow available books; return your own books.
- **Librarian:** manage catalog entries and process returns.
- **Admin:** manage catalog entries, view the loan register, and view borrower activity.

## Important limitations

This is still a frontend demo. Role selection is not real authentication, and Local Storage is not a secure shared database. Anyone using the same browser can alter stored data. Do not use this prototype for real member information or production library operations. A production release should add a backend API, database, password-based authentication, server-enforced authorization, input validation, and audit logging.

Book cover and library images are loaded from Unsplash URLs and require an internet connection. Google Fonts are also loaded remotely.
