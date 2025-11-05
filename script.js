// ✅ Simple and Working Book Recommendation System
let books = [];

// Load books when page loads
window.addEventListener('DOMContentLoaded', function() {
    loadBooks();
    setupEventListeners();
});

// 📚 Load books from dataset
async function loadBooks() {
    try {
        const response = await fetch('book_dataset.json');
        books = await response.json();
        if (!Array.isArray(books)) books = [];
        console.log('Books loaded successfully:', books.length);

        displayResults(books);
        updateResultCount(books.length);
    } catch (error) {
        console.error('Error loading books:', error);
        showError();
    }
}

// ⚙️ Setup event listeners for filters
function setupEventListeners() {
    document.getElementById('genre').addEventListener('change', getRecommendations);
    document.getElementById('level').addEventListener('change', getRecommendations);
    document.getElementById('length').addEventListener('change', getRecommendations);

    // Debounced input for language search
    const languageInput = document.getElementById('language');
    languageInput.addEventListener('input', function() {
        clearTimeout(this.timer);
        this.timer = setTimeout(getRecommendations, 500);
    });
}

// 🔍 Filter recommendations based on criteria
function getRecommendations() {
    const genre = document.getElementById('genre').value.trim();
    const level = document.getElementById('level').value.trim();
    const language = document.getElementById('language').value.trim();
    const length = document.getElementById('length').value.trim();

    console.log('Searching with:', { genre, level, language, length });

    showLoading();

    const filtered = books.filter(book => {
        const genreMatch = !genre || book.genre?.toLowerCase().includes(genre.toLowerCase());
        const levelMatch = !level || book.level?.toLowerCase() === level.toLowerCase();
        const languageMatch = !language || book.language?.toLowerCase().includes(language.toLowerCase());
        const lengthMatch = !length || book.length?.toLowerCase() === length.toLowerCase();

        return genreMatch && levelMatch && languageMatch && lengthMatch;
    });

    // Slight delay for better UX
    setTimeout(() => {
        displayResults(filtered);
        updateResultCount(filtered.length);
    }, Math.min(800, 200 + filtered.length * 10));
}

// 🖼️ Display book results
function displayResults(booksToShow) {
    const bookList = document.getElementById('bookList');

    if (!booksToShow || booksToShow.length === 0) {
        bookList.innerHTML = `
            <div class="no-results">
                <i class="fas fa-book"></i>
                <h3>No Books Found</h3>
                <p>Try adjusting your filters or search with different criteria</p>
            </div>
        `;
        return;
    }

    let html = '';
    booksToShow.forEach(book => {
        const levelClass = `level-${book.level.toLowerCase()}`;
        const levelBadge = `<span class="level-badge ${levelClass}">${book.level}</span>`;

        // 📏 Reading length indicator
        let lengthDots = '';
        if (book.length.toLowerCase() === 'short') {
            lengthDots = '<span class="length-dot filled"></span><span class="length-dot"></span><span class="length-dot"></span>';
        } else if (book.length.toLowerCase() === 'medium') {
            lengthDots = '<span class="length-dot filled"></span><span class="length-dot filled"></span><span class="length-dot"></span>';
        } else {
            lengthDots = '<span class="length-dot filled"></span><span class="length-dot filled"></span><span class="length-dot filled"></span>';
        }

        const isFeatured = book.id % 4 === 0;
        const featuredBadge = isFeatured ? '<div class="featured-badge">Featured</div>' : '';

        html += `
            <div class="book-card">
                ${featuredBadge}
                <h3>${book.title}</h3>
                <p><i class="fas fa-user"></i> <strong>Author:</strong> ${book.author}</p>
                <p><i class="fas fa-tag"></i> <strong>Genre:</strong> ${book.genre}</p>
                <p><i class="fas fa-chart-line"></i> <strong>Level:</strong> ${book.level} ${levelBadge}</p>
                <p><i class="fas fa-ruler-combined"></i> <strong>Length:</strong> ${book.length} 
                    <span class="length-indicator">${lengthDots}</span>
                </p>
                <p><i class="fas fa-language"></i> <strong>Language:</strong> ${book.language}</p>
                <p><i class="fas fa-id-badge"></i> <strong>ID:</strong> ${book.id}</p>
            </div>
        `;
    });
git 
    bookList.innerHTML = html;
}

// 🔁 Show all books
function showAllBooks() {
    document.getElementById('genre').value = '';
    document.getElementById('level').value = '';
    document.getElementById('language').value = '';
    document.getElementById('length').value = '';

    displayResults(books);
    updateResultCount(books.length);
}

// 🧮 Update result counter
function updateResultCount(count) {
    document.getElementById('resultCount').textContent = count;
}

// ⏳ Show loading animation
function showLoading() {
    const bookList = document.getElementById('bookList');
    bookList.innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Searching through ${books.length} books...</p>
        </div>
    `;
}

// ⚠️ Show error message
function showError() {
    const bookList = document.getElementById('bookList');
    bookList.innerHTML = `
        <div class="no-results">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>Error Loading Books</h3>
            <p>Please check if <strong>book_dataset.json</strong> exists in the same folder.</p>
            <button onclick="location.reload()" class="search-btn" style="margin-top: 1rem;">
                <i class="fas fa-redo"></i> Reload Page
            </button>
        </div>
    `;
}

// 🌍 Make functions global for HTML usage
window.getRecommendations = getRecommendations;
window.showAllBooks = showAllBooks;
