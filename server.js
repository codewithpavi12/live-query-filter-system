
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

// Load dataset
const dataset = require("./data/live_filter_catalog.json");

const resources = Array.isArray(dataset)
    ? dataset
    : dataset.resources || dataset.items || [];

// Get available categories
app.get("/api/categories", (req, res) => {
    const categories = [
        ...new Set(resources.map(item => item.category))
    ];

    res.json(categories);
});

// Search, filter and paginate resources
app.get("/api/resources", (req, res) => {
    const search = (req.query.search || "").toLowerCase();

    const selectedCategories = req.query.category
        ? Array.isArray(req.query.category)
            ? req.query.category
            : [req.query.category]
        : [];

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 6);

    // Search by title or category
    let filteredResources = resources.filter(item => {
        const matchesSearch =
            item.title.toLowerCase().includes(search) ||
            item.category.toLowerCase().includes(search);

        const matchesCategory =
            selectedCategories.length === 0 ||
            selectedCategories.includes(item.category);

        return matchesSearch && matchesCategory;
    });

    // Pagination
    const totalResources = filteredResources.length;
    const totalPages = Math.ceil(totalResources / limit);

    const startIndex = (page - 1) * limit;

    const paginatedResources = filteredResources.slice(
        startIndex,
        startIndex + limit
    );

    res.json({
        resources: paginatedResources,
        currentPage: page,
        totalPages: totalPages,
        totalResources: totalResources
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
