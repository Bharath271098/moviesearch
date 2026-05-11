/**
 * Movie Search Application
 * A production-ready frontend interface for interacting with the OMDb API.
 */

// --- Configuration ---
const API_KEY = '78f74c04';
const BASE_URL = 'https://www.omdbapi.com/';

// --- DOM Element References ---
const DOM = {
    input: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    clearBtn: document.getElementById('clearBtn'),
    suggestions: document.querySelectorAll('.suggestion-btn'),

    // UI View States
    states: {
        empty: document.getElementById('emptyState'),
        loading: document.getElementById('loadingState'),
        error: document.getElementById('errorState'),
    },

    // Result Elements
    errorMsg: document.getElementById('errorMessage'),
    resultsGrid: document.getElementById('resultsGrid'),
    resultsHeader: document.getElementById('resultsHeader'),
    resultsCount: document.getElementById('resultsCount')
};

// --- Initialization & Event Listeners ---

DOM.searchBtn.addEventListener('click', handleSearchRequest);

DOM.input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearchRequest();
});

// Toggle visibility of the "Clear Input" (x) button dynamically
DOM.input.addEventListener('input', () => {
    DOM.clearBtn.classList.toggle('hidden', DOM.input.value.trim().length === 0);
});

DOM.clearBtn.addEventListener('click', () => {
    DOM.input.value = '';
    DOM.clearBtn.classList.add('hidden');
    DOM.input.focus();
});

// Bind quick suggestion buttons
DOM.suggestions.forEach(btn => {
    btn.addEventListener('click', () => {
        DOM.input.value = btn.dataset.query;
        DOM.clearBtn.classList.remove('hidden');
        handleSearchRequest();
    });
});


// --- Application Core Logic ---

/**
 * Validates initialization before interacting with the search API
 */
async function handleSearchRequest() {
    const query = DOM.input.value.trim();

    if (!query) {
        setUIState('error', 'Please enter a title to search.');
        DOM.input.focus();
        return;
    }

    // Scroll gracefully toward the viewing area on search initialization
    document.querySelector('.results-section').scrollIntoView({ behavior: 'smooth' });

    if (API_KEY === 'YOUR_API_KEY' || !API_KEY.trim()) {
        setUIState('error', 'Missing API Key. Please configure script.js.');
        return;
    }

    setUIState('loading');

    try {
        const url = `${BASE_URL}?s=${encodeURIComponent(query)}&apikey=${API_KEY}`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP networking error: ${response.status}`);
        }

        const data = await response.json();

        // OMDb returns Response='True' explicitly formatted as a String
        if (data.Response === 'True') {
            renderMovies(data.Search, query);
        } else {
            setUIState('error', data.Error || 'No results found.');
        }

    } catch (error) {
        console.error('API Fetch Runtime Error:', error);
        setUIState('error', 'Failed to fetch data. Verify your network and API key.');
    }
}

/**
 * Renders the fetched data into the DOM safely via DocumentFragment
 * @param {Array} movies - The collection of movie objects
 * @param {string} query - The search string performed
 */
function renderMovies(movies, query) {
    DOM.resultsGrid.innerHTML = '';
    const fragment = document.createDocumentFragment();

    movies.forEach((movie, index) => {
        // Enforce fallback image logic
        const posterUrl = movie.Poster !== 'N/A'
            ? movie.Poster
            : 'https://placehold.co/400x600/e2e8f0/475569?text=No+Poster';

        const card = document.createElement('a');
        card.href = `details.html?id=${movie.imdbID}`;
        card.style.textDecoration = 'none';
        card.className = 'movie-card';
        card.style.animationDelay = `${index * 0.05}s`;

        card.innerHTML = `
            <div class="poster-wrapper">
                <img src="${posterUrl}" alt="${movie.Title}" class="movie-poster" loading="lazy">
            </div>
            <div class="movie-info">
                <h3 class="movie-title" title="${movie.Title}">${movie.Title}</h3>
                <div class="movie-meta">
                    <span class="movie-year">${movie.Year}</span>
                    <span class="movie-type">${movie.Type}</span>
                </div>
            </div>
        `;

        fragment.appendChild(card);
    });

    DOM.resultsGrid.appendChild(fragment);
    DOM.resultsCount.textContent = `Showing results for "${query}"`;

    setUIState('results');
}


// --- View State Orchestrator ---

/**
 * Centrally manages the visibility flow of application UI components
 * @param {'empty' | 'loading' | 'error' | 'results'} viewState 
 * @param {string} [errorMsgText] 
 */
function setUIState(viewState, errorMsgText = '') {
    // Hide dynamic nodes
    DOM.states.empty.classList.add('hidden');
    DOM.states.loading.classList.add('hidden');
    DOM.states.error.classList.add('hidden');
    DOM.resultsGrid.classList.add('hidden');
    DOM.resultsHeader.classList.add('hidden');

    // Normalize interactions
    DOM.input.disabled = false;
    DOM.searchBtn.disabled = false;

    // Show the requested layer
    switch (viewState) {
        case 'empty':
            DOM.states.empty.classList.remove('hidden');
            break;
        case 'loading':
            DOM.states.loading.classList.remove('hidden');
            DOM.input.disabled = true;
            DOM.searchBtn.disabled = true;
            break;
        case 'error':
            DOM.errorMsg.textContent = errorMsgText;
            DOM.states.error.classList.remove('hidden');
            break;
        case 'results':
            DOM.resultsGrid.classList.remove('hidden');
            DOM.resultsHeader.classList.remove('hidden');
            break;
    }
}
