/**
 * Individual Movie Details Application Logic
 */

const API_KEY = '78f74c04';
const BASE_URL = 'https://www.omdbapi.com/';

const DOM = {
    backBtn: document.getElementById('backBtn'),
    states: {
        loading: document.getElementById('loadingState'),
        error: document.getElementById('errorState'),
        details: document.getElementById('detailsCard')
    },
    errorMsg: document.getElementById('errorMessage'),

    poster: document.getElementById('dPoster'),
    title: document.getElementById('dTitle'),
    rating: document.getElementById('dRating'),
    year: document.getElementById('dYear'),
    rated: document.getElementById('dRated'),
    runtime: document.getElementById('dRuntime'),
    genre: document.getElementById('dGenre'),
    plot: document.getElementById('dPlot'),
    director: document.getElementById('dDirector'),
    writers: document.getElementById('dWriters'),
    actors: document.getElementById('dActors')
};

// Route user back to search directory
DOM.backBtn.addEventListener('click', () => {
    window.location.href = 'index.html';
});

// Extract payload safely
const urlParams = new URLSearchParams(window.location.search);
const movieId = urlParams.get('id');

/**
 * Initializes remote fetch using parsed ID
 */
async function fetchMovieDetails() {
    if (!movieId) {
        setUIState('error', 'No movie ID provided in URL path.');
        return;
    }

    if (API_KEY === 'YOUR_API_KEY' || !API_KEY.trim()) {
        setUIState('error', 'Missing API Key. Please configure details.js.');
        return;
    }

    setUIState('loading');

    try {
        const response = await fetch(`${BASE_URL}?i=${movieId}&plot=full&apikey=${API_KEY}`);

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (data.Response === 'True') {
            renderDetails(data);
        } else {
            setUIState('error', data.Error || 'Could not find details for this specific database ID.');
        }

    } catch (error) {
        console.error('API Fetch Runtime Error:', error);
        setUIState('error', 'Failed to fetch movie details. Check your connection or API limit.');
    }
}

/**
 * Pipes resolved JSON output safely into dynamic UI fields
 */
function renderDetails(movie) {
    document.title = `${movie.Title} - Movie Search Hub`;

    // Poster mapping logic utilizing placeholders uniformly
    DOM.poster.src = movie.Poster !== 'N/A'
        ? movie.Poster
        : 'https://placehold.co/400x600/e2e8f0/475569?text=No+Poster';
    DOM.poster.alt = movie.Title;

    DOM.title.textContent = movie.Title;
    DOM.rating.textContent = `⭐ ${movie.imdbRating}`;

    DOM.year.textContent = movie.Year;
    DOM.rated.textContent = movie.Rated;
    DOM.runtime.textContent = movie.Runtime;

    // Iterate string array representing specific thematic properties dynamically
    DOM.genre.innerHTML = '';
    if (movie.Genre && movie.Genre !== 'N/A') {
        const genres = movie.Genre.split(', ');
        genres.forEach(g => {
            const span = document.createElement('span');
            span.className = 'genre-pill';
            span.textContent = g;
            DOM.genre.appendChild(span);
        });
    }

    DOM.plot.textContent = movie.Plot;
    DOM.director.textContent = movie.Director;
    DOM.writers.textContent = movie.Writer;
    DOM.actors.textContent = movie.Actors;

    setUIState('details');
}

/**
 * Centrally swaps View Engine State configurations reliably based on async progress
 */
function setUIState(state, errMsg = '') {
    DOM.states.loading.classList.add('hidden');
    DOM.states.error.classList.add('hidden');
    DOM.states.details.classList.add('hidden');

    switch (state) {
        case 'loading':
            DOM.states.loading.classList.remove('hidden');
            break;
        case 'error':
            DOM.errorMsg.textContent = errMsg;
            DOM.states.error.classList.remove('hidden');
            break;
        case 'details':
            DOM.states.details.classList.remove('hidden');
            break;
    }
}

// Start Lifecycle Execution
fetchMovieDetails();
