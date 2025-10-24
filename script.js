// DOM elements
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const closeMenu = document.getElementById('closeMenu');
const overlay = document.getElementById('overlay');
const galleryGrid = document.getElementById('galleryGrid');
const yearFilter = document.getElementById('yearFilter');
const searchBtn = document.getElementById('searchBtn');
const searchBar = document.getElementById('searchBar');
const searchInput = document.getElementById('searchInput');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxDate = document.getElementById('lightboxDate');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxClose = document.getElementById('lightboxClose');
const noResults = document.getElementById('noResults');

let currentImageIndex = 0;
let filteredImages = [];
let allImages = []; // Store all images for filtering
let flatFilteredImages = []; // Store flattened array for lightbox navigation

// Load images from JSON file
async function loadImages() {
    try {
        const response = await fetch('images.json');
        const images = await response.json();
        allImages = [...images]; // Store all images
        filteredImages = groupImagesByYear(images);
        populateYearFilter(); // Call without parameters, use allImages
        renderGallery(filteredImages);
    } catch (error) {
        console.error('Error loading images:', error);
        // Fallback data if JSON fails to load
        const fallbackImages = [
            {
                "title": "Mountain Sunrise",
                "url": "https://picsum.photos/seed/mountain1/800/600.jpg",
                "year": 2024,
                "date": "2024-04-15"
            },
            {
                "title": "City Lights",
                "url": "https://picsum.photos/seed/city1/800/600.jpg",
                "year": 2023,
                "date": "2023-11-02"
            }
        ];
        allImages = [...fallbackImages];
        filteredImages = groupImagesByYear(fallbackImages);
        populateYearFilter(); // Call without parameters, use allImages
        renderGallery(filteredImages);
    }
}

// Group images by year in descending order
function groupImagesByYear(images) {
    // Group images by year
    const grouped = {};
    
    images.forEach(image => {
        if (!grouped[image.year]) {
            grouped[image.year] = [];
        }
        grouped[image.year].push(image);
    });
    
    // Sort years in descending order
    const sortedYears = Object.keys(grouped).sort((a, b) => b - a);
    
    // Create array of year sections
    const result = [];
    sortedYears.forEach(year => {
        result.push({
            year: parseInt(year),
            images: grouped[year]
        });
    });
    
    return result;
}

// Populate year filter dropdown
function populateYearFilter() {
    // Clear existing options except "All Years"
    while (yearFilter.options.length > 1) {
        yearFilter.remove(1);
    }
    
    // Use allImages to get all available years
    const years = [...new Set(allImages.map(img => img.year))].sort((a, b) => b - a);
    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    });
}

// Render gallery with year sections
function renderGallery(yearSections) {
    galleryGrid.innerHTML = '';
    
    if (yearSections.length === 0 || (yearSections.length === 1 && yearSections[0].images.length === 0)) {
        noResults.classList.add('active');
        return;
    }
    
    noResults.classList.remove('active');
    
    // Create a flat array for lightbox navigation
    flatFilteredImages = [];
    
    yearSections.forEach(section => {
        // Create year section
        const yearSection = document.createElement('div');
        yearSection.className = 'year-section';
        
        // Create year title
        const yearTitle = document.createElement('h2');
        yearTitle.className = 'year-title';
        yearTitle.textContent = section.year;
        yearSection.appendChild(yearTitle);
        
        // Create image grid for this year
        const yearGrid = document.createElement('div');
        yearGrid.className = 'year-grid';
        
        // Add images to grid and flat array
        section.images.forEach((image, index) => {
            const item = document.createElement('div');
            item.className = 'gallery-item';
            item.innerHTML = `
                <img src="${image.url}" alt="${image.title}">
                <div class="image-overlay">
                    <h3 class="image-title">${image.title}</h3>
                    <p class="image-date">${formatDate(image.date)}</p>
                </div>
            `;
            
            // Store the flat index for lightbox navigation
            const flatIndex = flatFilteredImages.length;
            flatFilteredImages.push(image);
            
            item.addEventListener('click', () => openLightbox(flatIndex));
            yearGrid.appendChild(item);
        });
        
        yearSection.appendChild(yearGrid);
        galleryGrid.appendChild(yearSection);
    });
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Open lightbox
function openLightbox(index) {
    currentImageIndex = index;
    const image = flatFilteredImages[index];
    lightboxImg.src = image.url;
    lightboxTitle.textContent = image.title;
    lightboxDate.textContent = `${formatDate(image.date)} • ${image.year}`;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close lightbox
function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

// Navigate lightbox
function navigateLightbox(direction) {
    if (direction === 'prev') {
        currentImageIndex = (currentImageIndex - 1 + flatFilteredImages.length) % flatFilteredImages.length;
    } else {
        currentImageIndex = (currentImageIndex + 1) % flatFilteredImages.length;
    }
    openLightbox(currentImageIndex);
}

// Filter images
function filterImages() {
    const selectedYear = yearFilter.value;
    const searchTerm = searchInput.value.toLowerCase();
    
    // Filter all images based on search and year
    let filtered = allImages.filter(image => {
        const yearMatch = selectedYear === 'all' || image.year == selectedYear;
        const searchMatch = !searchTerm || 
            image.title.toLowerCase().includes(searchTerm) || 
            image.year.toString().includes(searchTerm);
        return yearMatch && searchMatch;
    });
    
    // Group the filtered images by year
    filteredImages = groupImagesByYear(filtered);
    renderGallery(filteredImages);
}

// Toggle mobile menu
function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    overlay.classList.toggle('active');
}

// Close mobile menu
function closeMobileMenu() {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('active');
    overlay.classList.remove('active');
}

// Event listeners
hamburger.addEventListener('click', toggleMobileMenu);
closeMenu.addEventListener('click', closeMobileMenu);
overlay.addEventListener('click', closeMobileMenu);

// Close mobile menu when clicking on a link
document.querySelectorAll('.mobile-menu-list a').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
});

searchBtn.addEventListener('click', () => {
    searchBtn.classList.toggle('active');
    searchBar.classList.toggle('active');
    if (searchBar.classList.contains('active')) {
        searchInput.focus();
    }
});

searchInput.addEventListener('input', filterImages);
yearFilter.addEventListener('change', filterImages);

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', () => navigateLightbox('prev'));
lightboxNext.addEventListener('click', () => navigateLightbox('next'));

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
        closeLightbox();
    }
});

document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('active')) {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') navigateLightbox('prev');
        if (e.key === 'ArrowRight') navigateLightbox('next');
    }
});

// Initialize the gallery when the page loads
document.addEventListener('DOMContentLoaded', loadImages);