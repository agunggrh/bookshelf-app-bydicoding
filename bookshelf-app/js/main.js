// Storage Key
const STORAGE_KEY = 'BOOKSHELF_APP';
const RENDER_EVENT = 'render-books';

// Global variables
let books = [];
let editingBookId = null;

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
  loadBooksFromStorage();
  
  const bookForm = document.getElementById('bookForm');
  const searchForm = document.getElementById('searchBook');
  const isCompleteCheckbox = document.getElementById('bookFormIsComplete');
  
  bookForm.addEventListener('submit', handleBookFormSubmit);
  searchForm.addEventListener('submit', handleSearchSubmit);
  isCompleteCheckbox.addEventListener('change', updateSubmitButtonText);
  
  document.addEventListener(RENDER_EVENT, function() {
  renderBooks();
});

// Set tahun otomatis di footer
  const currentYearElement = document.getElementById('currentYear');
  if (currentYearElement) {
    currentYearElement.textContent = new Date().getFullYear();
  }
  
  // Initial render
  document.dispatchEvent(new Event(RENDER_EVENT));
});

// Update submit button text based on checkbox
function updateSubmitButtonText() {
  const isComplete = document.getElementById('bookFormIsComplete').checked;
  const submitButton = document.getElementById('bookFormSubmit');
  const span = submitButton.querySelector('span');
  
  if (isComplete) {
    span.textContent = 'Selesai dibaca';
  } else {
    span.textContent = 'Belum selesai dibaca';
  }
}

// Handle form submission (add or edit book)
function handleBookFormSubmit(event) {
  event.preventDefault();
  
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = parseInt(document.getElementById('bookFormYear').value);
  const isComplete = document.getElementById('bookFormIsComplete').checked;
  
  if (editingBookId !== null) {
    // Edit mode
    updateBook(editingBookId, title, author, year, isComplete);
    editingBookId = null;
    resetForm();
  } else {
    // Add mode
    addBook(title, author, year, isComplete);
  }
  
  event.target.reset();
  updateSubmitButtonText();
}

// Handle search form submission
function handleSearchSubmit(event) {
  event.preventDefault();
  const searchTitle = document.getElementById('searchBookTitle').value.toLowerCase();
  renderBooks(searchTitle);
}

// Add a new book
function addBook(title, author, year, isComplete) {
  const book = {
    id: Number(new Date()),
    title,
    author,
    year,
    isComplete
  };
  
  books.push(book);
  saveBooksToStorage();
  document.dispatchEvent(new Event(RENDER_EVENT));
}

// Update an existing book
function updateBook(id, title, author, year, isComplete) {
  const bookIndex = books.findIndex(book => book.id === id);
  
  if (bookIndex !== -1) {
    books[bookIndex] = {
      id,
      title,
      author,
      year,
      isComplete
    };
    
    saveBooksToStorage();
    document.dispatchEvent(new Event(RENDER_EVENT));
  }
}

// Delete a book
function deleteBook(id) {
  if (confirm('Apakah Anda yakin ingin menghapus buku ini?')) {
    books = books.filter(book => book.id !== id);
    saveBooksToStorage();
    document.dispatchEvent(new Event(RENDER_EVENT));
  }
}

// Toggle book completion status
function toggleBookComplete(id) {
  const book = books.find(book => book.id === id);
  
  if (book) {
    book.isComplete = !book.isComplete;
    saveBooksToStorage();
    document.dispatchEvent(new Event(RENDER_EVENT));
  }
}

// Edit a book - populate form
function editBook(id) {
  const book = books.find(book => book.id === id);
  
  if (book) {
    editingBookId = id;
    
    document.getElementById('bookFormTitle').value = book.title;
    document.getElementById('bookFormAuthor').value = book.author;
    document.getElementById('bookFormYear').value = book.year;
    document.getElementById('bookFormIsComplete').checked = book.isComplete;
    
    updateSubmitButtonText();
    
    // Change submit button text
    const submitButton = document.getElementById('bookFormSubmit');
    const originalHtml = submitButton.innerHTML;
    submitButton.innerHTML = 'Update Buku';
    
    // Scroll to form
    document.getElementById('bookForm').scrollIntoView({ behavior: 'smooth' });
    
    // Store original HTML for reset
    submitButton.dataset.originalHtml = originalHtml;
  }
}

// Reset form to add mode
function resetForm() {
  const submitButton = document.getElementById('bookFormSubmit');
  if (submitButton.dataset.originalHtml) {
    submitButton.innerHTML = submitButton.dataset.originalHtml;
    delete submitButton.dataset.originalHtml;
  }
}

// Create book item element
function createBookElement(book) {
  const bookItem = document.createElement('div');
  bookItem.setAttribute('data-bookid', book.id);
  bookItem.setAttribute('data-testid', 'bookItem');
  
  const title = document.createElement('h3');
  title.setAttribute('data-testid', 'bookItemTitle');
  title.textContent = book.title;
  
  const author = document.createElement('p');
  author.setAttribute('data-testid', 'bookItemAuthor');
  author.textContent = `Penulis: ${book.author}`;
  
  const year = document.createElement('p');
  year.setAttribute('data-testid', 'bookItemYear');
  year.textContent = `Tahun: ${book.year}`;
  
  const buttonContainer = document.createElement('div');
  
  // Toggle complete button
  const toggleButton = document.createElement('button');
  toggleButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
  toggleButton.textContent = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
  toggleButton.addEventListener('click', () => toggleBookComplete(book.id));
  
  // Delete button
  const deleteButton = document.createElement('button');
  deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteButton.textContent = 'Hapus Buku';
  deleteButton.addEventListener('click', () => deleteBook(book.id));
  
  // Edit button
  const editButton = document.createElement('button');
  editButton.setAttribute('data-testid', 'bookItemEditButton');
  editButton.textContent = 'Edit Buku';
  editButton.addEventListener('click', () => editBook(book.id));
  
  buttonContainer.append(toggleButton, deleteButton, editButton);
  bookItem.append(title, author, year, buttonContainer);
  
  return bookItem;
}

// Render books to the shelves
function renderBooks(searchQuery = '') {
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');
  
  // Clear existing content
  incompleteBookList.innerHTML = '';
  completeBookList.innerHTML = '';
  
  // Filter books based on search query
  const filteredBooks = searchQuery
    ? books.filter(book => book.title.toLowerCase().includes(searchQuery))
    : books;
  
  // Separate books by completion status
  const incompleteBooks = filteredBooks.filter(book => !book.isComplete);
  const completeBooks = filteredBooks.filter(book => book.isComplete);
  
  // Render incomplete books
  if (incompleteBooks.length === 0) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = searchQuery 
      ? 'Tidak ada buku yang ditemukan' 
      : 'Belum ada buku di rak ini';
    incompleteBookList.appendChild(emptyMessage);
  } else {
    const bookListContainer = document.createElement('div');
    bookListContainer.className = 'book-list';
    incompleteBooks.forEach(book => {
      bookListContainer.appendChild(createBookElement(book));
    });
    incompleteBookList.appendChild(bookListContainer);
  }
  
  // Render complete books
  if (completeBooks.length === 0) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = searchQuery 
      ? 'Tidak ada buku yang ditemukan' 
      : 'Belum ada buku di rak ini';
    completeBookList.appendChild(emptyMessage);
  } else {
    const bookListContainer = document.createElement('div');
    bookListContainer.className = 'book-list';
    completeBooks.forEach(book => {
      bookListContainer.appendChild(createBookElement(book));
    });
    completeBookList.appendChild(bookListContainer);
  }
}

// Save books to localStorage
function saveBooksToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

// Load books from localStorage
function loadBooksFromStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  
  if (data) {
    books = JSON.parse(data);
  }
}
