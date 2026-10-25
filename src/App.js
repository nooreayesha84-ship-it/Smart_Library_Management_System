import React, { useEffect, useMemo, useState } from 'react';
import './style.css';

const initialBooks = [
  { id: 1, title: 'Atomic Habits', author: 'James Clear', category: 'Personal Growth', year: 2018, isbn: '9780735211292', total: 4, available: 3, cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=700&q=85' },
  { id: 2, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Classic Fiction', year: 1925, isbn: '9780743273565', total: 3, available: 2, cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=700&q=85' },
  { id: 3, title: 'Educated', author: 'Tara Westover', category: 'Memoir', year: 2018, isbn: '9780399590504', total: 2, available: 2, cover: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=700&q=85' },
  { id: 4, title: 'Sapiens', author: 'Yuval Noah Harari', category: 'History', year: 2011, isbn: '9780062316097', total: 5, available: 4, cover: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=700&q=85' },
  { id: 5, title: 'The Silent Patient', author: 'Alex Michaelides', category: 'Mystery', year: 2019, isbn: '9781250301697', total: 3, available: 3, cover: 'https://images.unsplash.com/photo-1513001900722-370f803f498d?auto=format&fit=crop&w=700&q=85' },
  { id: 6, title: 'Deep Work', author: 'Cal Newport', category: 'Productivity', year: 2016, isbn: '9781455586691', total: 4, available: 2, cover: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=700&q=85' },
];
const starterLoans = [
  { id: 101, bookId: 1, borrower: 'Maya Chen', borrowedAt: '2026-10-18', dueAt: '2026-11-01', returnedAt: null },
  { id: 102, bookId: 4, borrower: 'Oliver James', borrowedAt: '2026-10-20', dueAt: '2026-11-03', returnedAt: null },
];
const readStore = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };

export default function App() {
  const [user, setUser] = useState(() => readStore('shelf_user', null));
  const [books, setBooks] = useState(() => readStore('shelf_books', initialBooks));
  const [loans, setLoans] = useState(() => readStore('shelf_loans', starterLoans));
  const [view, setView] = useState('overview');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [sort, setSort] = useState('title');
  const [notice, setNotice] = useState('');
  const [showBookForm, setShowBookForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [bookForm, setBookForm] = useState({ title: '', author: '', category: 'Fiction', year: new Date().getFullYear(), isbn: '', total: 1, cover: '' });
  const [loginName, setLoginName] = useState('Alex Morgan');
  const [loginRole, setLoginRole] = useState('Member');

  useEffect(() => { localStorage.setItem('shelf_books', JSON.stringify(books)); }, [books]);
  useEffect(() => { localStorage.setItem('shelf_loans', JSON.stringify(loans)); }, [loans]);
  useEffect(() => { if (user) localStorage.setItem('shelf_user', JSON.stringify(user)); else localStorage.removeItem('shelf_user'); }, [user]);
  useEffect(() => { if (notice) { const timer = setTimeout(() => setNotice(''), 3200); return () => clearTimeout(timer); } }, [notice]);

  const activeLoans = loans.filter(l => !l.returnedAt);
  const categories = ['All categories', ...Array.from(new Set(books.map(b => b.category))).sort()];
  const filteredBooks = useMemo(() => books.filter(b => {
    const text = `${b.title} ${b.author} ${b.isbn} ${b.category}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (category === 'All categories' || b.category === category);
  }).sort((a, b) => sort === 'author' ? a.author.localeCompare(b.author) : sort === 'year' ? b.year - a.year : a.title.localeCompare(b.title)), [books, query, category, sort]);
  const myLoans = activeLoans.filter(l => l.borrower.toLowerCase() === (user?.name || '').toLowerCase());
  const canManage = user && ['Admin', 'Librarian'].includes(user.role);

  function signIn(e) { e.preventDefault(); if (!loginName.trim()) return; setUser({ name: loginName.trim(), role: loginRole }); setView('overview'); setNotice(`Welcome to The Reading Room, ${loginName.trim().split(' ')[0]}.`); }
  function signOut() { setUser(null); setView('overview'); setNotice('You have been signed out.'); }
  function borrowBook(book) {
    if (!user) return;
    if (book.available < 1) { setNotice('This title is currently checked out.'); return; }
    if (activeLoans.some(l => l.bookId === book.id && l.borrower.toLowerCase() === user.name.toLowerCase())) { setNotice('You already have this title checked out.'); return; }
    const today = new Date(); const due = new Date(today); due.setDate(due.getDate() + 14);
    setBooks(prev => prev.map(b => b.id === book.id ? { ...b, available: b.available - 1 } : b));
    setLoans(prev => [{ id: Date.now(), bookId: book.id, borrower: user.name, borrowedAt: today.toISOString().slice(0, 10), dueAt: due.toISOString().slice(0, 10), returnedAt: null }, ...prev]);
    setNotice(`“${book.title}” has been checked out for 14 days.`);
  }
  function returnBook(loan) {
    if (!user || (!canManage && loan.borrower.toLowerCase() !== user.name.toLowerCase())) return;
    setLoans(prev => prev.map(l => l.id === loan.id ? { ...l, returnedAt: new Date().toISOString().slice(0, 10) } : l));
    setBooks(prev => prev.map(b => b.id === loan.bookId ? { ...b, available: Math.min(b.total, b.available + 1) } : b));
    setNotice('Book return recorded successfully.');
  }
  function openAddBook(book = null) {
    setEditingBook(book);
    setBookForm(book ? { ...book } : { title: '', author: '', category: 'Fiction', year: new Date().getFullYear(), isbn: '', total: 1, cover: '' });
    setShowBookForm(true);
  }
  function saveBook(e) {
    e.preventDefault();
    const total = Math.max(1, Number(bookForm.total) || 1);
    if (editingBook) {
      const borrowed = editingBook.total - editingBook.available;
      setBooks(prev => prev.map(b => b.id === editingBook.id ? { ...b, ...bookForm, year: Number(bookForm.year), total, available: Math.max(0, total - borrowed) } : b));
      setNotice('Book details updated.');
    } else {
      setBooks(prev => [...prev, { ...bookForm, id: Date.now(), year: Number(bookForm.year), total, available: total, cover: bookForm.cover || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=700&q=85' }]);
      setNotice('New book added to the catalog.');
    }
    setShowBookForm(false);
  }
  function deleteBook(book) {
    if (activeLoans.some(l => l.bookId === book.id)) { setNotice('Return all copies before removing this title.'); return; }
    if (window.confirm(`Remove “${book.title}” from the catalog?`)) { setBooks(prev => prev.filter(b => b.id !== book.id)); setNotice('Book removed from catalog.'); }
  }
  const bookFor = id => books.find(b => b.id === id) || { title: 'Removed title', author: '—', cover: '' };

  if (!user) return <div className="login-screen"><div className="login-photo"><div className="login-brand"><span className="brand-mark">R</span><span>THE READING ROOM</span></div><div className="login-quote"><span className="eyebrow">A PLACE TO PAUSE</span><h1>Find a little<br/><em>quiet</em> in every chapter.</h1><p>A thoughtfully curated library for curious minds and lifelong readers.</p></div><div className="photo-caption">A WORLD OF STORIES, WAITING FOR YOU</div></div><div className="login-panel"><div className="login-panel-inner"><div className="mobile-brand"><span className="brand-mark">R</span> THE READING ROOM</div><span className="eyebrow gold-text">WELCOME BACK</span><h2>Your next chapter<br/>starts here.</h2><p className="muted">Sign in to explore the collection and manage your reading.</p><form onSubmit={signIn} className="login-form"><label>Your name<input value={loginName} onChange={e => setLoginName(e.target.value)} placeholder="Enter your name" required /></label><label>Continue as<select value={loginRole} onChange={e => setLoginRole(e.target.value)}><option>Member</option><option>Librarian</option><option>Admin</option></select></label><button className="primary-btn full-btn" type="submit">Enter the library <span>↗</span></button></form><div className="demo-note"><span className="status-dot"/> Demo mode · data is saved in this browser</div><p className="login-foot">By continuing, you're joining a community built around the joy of reading.</p></div></div></div>;

  return <div className="app-shell"><aside className="sidebar"><div className="brand"><span className="brand-mark">R</span><span className="brand-name">THE READING ROOM<small>LIBRARY & ARCHIVE</small></span></div><div className="nav-label">YOUR SPACE</div><button className={`nav-item ${view === 'overview' ? 'active' : ''}`} onClick={() => setView('overview')}><span>◫</span> Overview</button><button className={`nav-item ${view === 'catalog' ? 'active' : ''}`} onClick={() => setView('catalog')}><span>▤</span> Book collection</button><button className={`nav-item ${view === 'loans' ? 'active' : ''}`} onClick={() => setView('loans')}><span>↔</span> {canManage ? 'Loan register' : 'My borrowed books'}{!canManage && myLoans.length > 0 && <b className="nav-count">{myLoans.length}</b>}</button>{canManage && <><div className="nav-label nav-label-spaced">MANAGEMENT</div><button className={`nav-item ${view === 'inventory' ? 'active' : ''}`} onClick={() => setView('inventory')}><span>▦</span> Inventory</button><button className={`nav-item ${view === 'members' ? 'active' : ''}`} onClick={() => setView('members')}><span>♙</span> Borrowers</button></>}<div className="sidebar-bottom"><div className="sidebar-reading"><div className="tiny-book-stack"><span/><span/><span/></div><p>“A room without books is like a body without a soul.”</p><small>— CICERO</small></div><div className="profile-row"><div className="avatar">{user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}</div><div className="profile-info"><strong>{user.name}</strong><small>{user.role}</small></div><button className="logout-icon" title="Log out" onClick={signOut}>↪</button></div></div></aside>
    <main className="main-area"><header className="topbar"><div><span className="breadcrumb">LIBRARY <span>/</span> {view.replace('-', ' ').toUpperCase()}</span><h2>{view === 'overview' ? `Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, ${user.name.split(' ')[0]}.` : ({ catalog: 'Explore the collection', loans: canManage ? 'Loan register' : 'Your reading shelf', inventory: 'Book inventory', members: 'Borrower directory' }[view] || 'Library overview')}</h2></div><div className="topbar-actions"><span className="open-status"><i/> LIBRARY OPEN</span><button className="icon-button" title="Sign out" onClick={signOut}>↪</button><div className="avatar small-avatar">{user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}</div></div></header>
    {view === 'overview' && <><section className="hero-banner"><div className="hero-copy"><span className="eyebrow">YOUR DAILY DOSE OF DISCOVERY</span><h1>Somewhere, a story<br/>is waiting <em>for you.</em></h1><p>Take a breath. Turn a page. Find your next favorite.</p><button className="primary-btn" onClick={() => setView('catalog')}>Explore the collection <span>↗</span></button></div><div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-book">THE<br/>ART OF<br/><i>SLOW</i><br/>LIVING</div><div className="hero-stamp">READ<br/>MORE<br/>WONDER</div></div><div className="hero-index">01 — 04</div></section><section className="stats-grid"><Stat label="TITLES IN COLLECTION" value={books.length} detail="Across all categories" icon="▤"/><Stat label="COPIES AVAILABLE" value={books.reduce((s,b)=>s+b.available,0)} detail="Ready for a new reader" icon="◉"/><Stat label="CURRENT LOANS" value={activeLoans.length} detail="Books out in the world" icon="↗"/><Stat label="YOUR CHECKOUTS" value={myLoans.length} detail="Currently on your shelf" icon="♡"/></section><section className="section-block"><div className="section-heading"><div><span className="eyebrow gold-text">HANDPICKED FOR YOU</span><h3>Books worth your time</h3></div><button className="text-link" onClick={() => setView('catalog')}>View all books <span>→</span></button></div><BookGrid books={books.slice().sort((a,b)=>a.title.localeCompare(b.title)).slice(0,4)} user={user} canManage={canManage} onBorrow={borrowBook} onEdit={openAddBook} onDelete={deleteBook}/></section><section className="reading-banner"><div><span className="eyebrow">MAKE ROOM FOR WONDER</span><h3>One more chapter.<br/><em>One more possibility.</em></h3></div><button className="outline-btn" onClick={() => setView('catalog')}>Find your next read ↗</button></section></>}
    {(view === 'catalog' || view === 'inventory') && <section className="page-section"><div className="collection-toolbar"><div><span className="eyebrow gold-text">THE LIBRARY CATALOG</span><p className="muted">Discover something wonderful, one page at a time.</p></div>{canManage && <button className="primary-btn" onClick={() => openAddBook()}>＋ Add a book</button>}</div><div className="filters"><div className="search-field"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search title, author, ISBN..."/></div><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="title">Sort: Title A–Z</option><option value="author">Sort: Author A–Z</option><option value="year">Sort: Newest year</option></select></div><div className="results-line"><span>{filteredBooks.length} {filteredBooks.length === 1 ? 'title' : 'titles'} found</span><span>Sorted by {sort === 'title' ? 'title' : sort === 'author' ? 'author' : 'publication year'}</span></div><BookGrid books={filteredBooks} user={user} canManage={canManage} onBorrow={borrowBook} onEdit={openAddBook} onDelete={deleteBook}/>{filteredBooks.length === 0 && <div className="empty-state"><span>⌕</span><h3>No books found</h3><p>Try another search term or category.</p><button className="outline-btn" onClick={()=>{setQuery('');setCategory('All categories')}}>Clear filters</button></div>}</section>}
    {view === 'loans' && <section className="page-section"><div className="section-heading"><div><span className="eyebrow gold-text">{canManage ? 'CIRCULATION' : 'YOUR READING HISTORY'}</span><h3>{canManage ? 'Active and returned loans' : 'Books on your shelf'}</h3></div></div><div className="loan-list">{(canManage ? loans : loans.filter(l=>l.borrower.toLowerCase()===user.name.toLowerCase())).map(loan=>{const b=bookFor(loan.bookId); const overdue=!loan.returnedAt && loan.dueAt < new Date().toISOString().slice(0,10);return <div className="loan-row" key={loan.id}><img src={b.cover} alt=""/><div className="loan-book"><strong>{b.title}</strong><span>{b.author}</span><small>{loan.borrower} · Borrowed {loan.borrowedAt}</small></div><div className="loan-due"><span className={`pill ${loan.returnedAt?'pill-returned':overdue?'pill-overdue':'pill-active'}`}>{loan.returnedAt?'Returned':overdue?'Overdue':'Checked out'}</span><small>{loan.returnedAt ? `Returned ${loan.returnedAt}` : `Due ${loan.dueAt}`}</small></div>{!loan.returnedAt && (canManage || loan.borrower.toLowerCase()===user.name.toLowerCase()) && <button className="outline-btn compact-btn" onClick={()=>returnBook(loan)}>Return book</button>}</div>})}{(canManage ? loans : loans.filter(l=>l.borrower.toLowerCase()===user.name.toLowerCase())).length===0 && <div className="empty-state"><span>↔</span><h3>Your shelf is waiting</h3><p>When you borrow a book, it will appear here.</p><button className="primary-btn" onClick={()=>setView('catalog')}>Browse books ↗</button></div>}</div></section>}
    {view === 'members' && <section className="page-section"><span className="eyebrow gold-text">COMMUNITY</span><h3>Borrower directory</h3><p className="muted">Members with current or previous loan activity.</p><div className="table-wrap"><table><thead><tr><th>MEMBER</th><th>ACTIVE LOANS</th><th>LOAN HISTORY</th></tr></thead><tbody>{Array.from(new Set(loans.map(l=>l.borrower))).sort().map(name=><tr key={name}><td><div className="table-person"><div className="avatar">{name.split(' ').map(n=>n[0]).slice(0,2).join('')}</div><strong>{name}</strong></div></td><td>{activeLoans.filter(l=>l.borrower===name).length}</td><td>{loans.filter(l=>l.borrower===name).length} records</td></tr>)}</tbody></table></div></section>}
    <footer className="footer"><span>© 2026 THE READING ROOM</span><span>MADE FOR THE LOVE OF READING <b>✦</b></span></footer></main>
    {showBookForm && <div className="modal-backdrop" onClick={()=>setShowBookForm(false)}><div className="book-modal" onClick={e=>e.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow gold-text">CATALOG MANAGEMENT</span><h3>{editingBook?'Edit book details':'Add a new title'}</h3></div><button className="icon-button" onClick={()=>setShowBookForm(false)}>×</button></div><form className="book-form" onSubmit={saveBook}><label>Book title<input required value={bookForm.title} onChange={e=>setBookForm({...bookForm,title:e.target.value})}/></label><label>Author<input required value={bookForm.author} onChange={e=>setBookForm({...bookForm,author:e.target.value})}/></label><div className="form-pair"><label>Category<input required value={bookForm.category} onChange={e=>setBookForm({...bookForm,category:e.target.value})}/></label><label>Publication year<input type="number" min="0" max="2100" value={bookForm.year} onChange={e=>setBookForm({...bookForm,year:e.target.value})}/></label></div><div className="form-pair"><label>ISBN<input value={bookForm.isbn} onChange={e=>setBookForm({...bookForm,isbn:e.target.value})}/></label><label>Total copies<input type="number" min="1" required value={bookForm.total} onChange={e=>setBookForm({...bookForm,total:e.target.value})}/></label></div><label>Cover image URL<input type="url" placeholder="https://..." value={bookForm.cover} onChange={e=>setBookForm({...bookForm,cover:e.target.value})}/></label><div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>setShowBookForm(false)}>Cancel</button><button type="submit" className="primary-btn">{editingBook?'Save changes':'Add to collection'} ↗</button></div></form></div></div>}
    {notice && <div className="toast"><span>✦</span>{notice}<button onClick={()=>setNotice('')}>×</button></div>}
  </div>;
}
function Stat({label,value,detail,icon}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><div className="stat-value">{value}</div><div className="stat-detail"><i/>{detail}</div></div>; }
function BookGrid({books,user,canManage,onBorrow,onEdit,onDelete}) { return <div className="book-grid">{books.map(book=><article className="book-card" key={book.id}><div className="book-cover-wrap"><img className="book-cover" src={book.cover} alt={`Cover artwork for ${book.title}`} onError={e=>{e.currentTarget.src='https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=700&q=85';}}/><span className={`availability ${book.available>0?'available':'unavailable'}`}><i/>{book.available>0?`${book.available} available`:'Checked out'}</span><span className="book-year">{book.year}</span></div><div className="book-card-body"><span className="book-category">{book.category}</span><h4>{book.title}</h4><p>{book.author}</p><div className="book-card-bottom"><span className="copies-label">{book.total} {book.total===1?'copy':'copies'} total</span>{user?.role==='Member' && <button className="borrow-btn" disabled={book.available<1} onClick={()=>onBorrow(book)}>{book.available>0?'Borrow +':'Unavailable'}</button>}{canManage && <div className="manage-actions"><button title="Edit book" onClick={()=>onEdit(book)}>Edit</button><button title="Remove book" onClick={()=>onDelete(book)}>⋯</button></div>}</div></div></article>)}</div>; }
