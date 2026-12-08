
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");
const resultsGrid = document.getElementById("resultsGrid");
const statusMessage = document.getElementById("statusMessage");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const pageInfo = document.getElementById("pageInfo");

let currentPage = 1;
let totalPages = 1;
const limit = 6;

// Load categories
async function loadCategories() {
    try {
        const response = await fetch("/api/categories");
        const categories = await response.json();

        categoryFilters.innerHTML = categories.map(category => `
            <label>
                <input type="checkbox" value="${category}">
                ${category}
            </label>
        `).join("");

        categoryFilters.addEventListener("change", () => {
            currentPage = 1;
            loadResources();
        });

    } catch (error) {
        statusMessage.textContent = "Unable to load categories.";
    }
}

// Load resources from backend
async function loadResources() {
    statusMessage.textContent = "Loading resources...";
    resultsGrid.innerHTML = "";

    const search = searchInput.value.trim();

    const selectedCategories = Array.from(
        categoryFilters.querySelectorAll("input:checked")
    ).map(input => input.value);

    const params = new URLSearchParams({
        search,
        page: currentPage,
        limit
    });

    selectedCategories.forEach(category => {
        params.append("category", category);
    });

    try {
        const response = await fetch(`/api/resources?${params}`);

        if (!response.ok) {
            throw new Error("Failed to fetch resources");
        }

        const data = await response.json();

        totalPages = data.totalPages;

        if (data.resources.length === 0) {
            statusMessage.textContent = "No resources found.";
        } else {
            statusMessage.textContent =
                `Showing ${data.resources.length} resources`;

            resultsGrid.innerHTML = data.resources.map(resource => `
                <div class="resource-card">
                    <h3>${resource.title}</h3>
                    <p>Category: ${resource.category}</p>
                    <p>Level: ${resource.level}</p>
                    <p>Duration: ${resource.durationMinutes} minutes</p>
                    <p>Rating: ${resource.rating}</p>
                </div>
            `).join("");
        }

        pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
        prevButton.disabled = currentPage <= 1;
        nextButton.disabled = currentPage >= totalPages;

    } catch (error) {
        statusMessage.textContent = "Error loading resources.";
    }
}

// Debounced search
let debounceTimer;

searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
        currentPage = 1;
        loadResources();
    }, 500);
});

// Pagination
prevButton.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        loadResources();
    }
});

nextButton.addEventListener("click", () => {
    if (currentPage < totalPages) {
        currentPage++;
        loadResources();
    }
});

// Start application
loadCategories();
loadResources();
