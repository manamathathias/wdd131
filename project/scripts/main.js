// ======================================================
// COMPUTER BASICS TRAINING
// Main JavaScript File
// ======================================================


// ------------------------------------------------------
// 1. LESSON DATA (ARRAY OF OBJECTS)
// ------------------------------------------------------

const lessons = [
    {
        id: "computer-fundamentals",
        title: "Computer Fundamentals",
        category: "Basics",
        duration: 10,
        level: "Beginner"
    },
    {
        id: "file-management",
        title: "File and Folder Management",
        category: "Files",
        duration: 15,
        level: "Beginner"
    },
    {
        id: "email-skills",
        title: "Email Skills",
        category: "Communication",
        duration: 15,
        level: "Beginner"
    },
    {
        id: "internet-safety",
        title: "Internet Safety",
        category: "Safety",
        duration: 12,
        level: "Beginner"
    },
    {
        id: "document-skills",
        title: "Working with Documents",
        category: "Documents",
        duration: 20,
        level: "Beginner"
    },
    {
        id: "practice",
        title: "Test Your Computer Skills",
        category: "Practice",
        duration: 10,
        level: "Beginner"
    }
];


// ------------------------------------------------------
// 2. LOCAL STORAGE KEYS
// ------------------------------------------------------

const SAVED_LESSONS_KEY = "computerBasicsSavedLessons";
const QUESTIONS_KEY = "computerBasicsQuestions";


// ------------------------------------------------------
// 3. SAFE LOCAL STORAGE FUNCTIONS
// ------------------------------------------------------

function getStoredData(key) {
    try {
        const data = localStorage.getItem(key);

        if (!data) {
            return [];
        }

        const parsedData = JSON.parse(data);

        return Array.isArray(parsedData) ? parsedData : [];

    } catch (error) {
        console.error(`Unable to read ${key}:`, error);
        return [];
    }
}


function storeData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;

    } catch (error) {
        console.error(`Unable to save ${key}:`, error);
        return false;
    }
}


// ------------------------------------------------------
// 4. MOBILE NAVIGATION
// ------------------------------------------------------

function initializeNavigation() {
    const menuButton = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".navigation");

    if (!menuButton || !navigation) {
        return;
    }

    menuButton.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("open");

        menuButton.setAttribute("aria-expanded", `${isOpen}`);

        menuButton.setAttribute(
            "aria-label",
            `${isOpen ? "Close" : "Open"} navigation menu`
        );
    });

    const navigationLinks = navigation.querySelectorAll("a");

    navigationLinks.forEach((link) => {
        link.addEventListener("click", () => {
            navigation.classList.remove("open");

            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation menu");
        });
    });
}


// ------------------------------------------------------
// 5. LESSON SEARCH
// ------------------------------------------------------

function initializeSearch() {
    const searchForm = document.querySelector("#lesson-search");
    const searchInput = document.querySelector("#search-input");
    const searchFeedback = document.querySelector("#search-feedback");
    const noResults = document.querySelector("#no-results");

    const lessonCards = document.querySelectorAll(".lesson-card");

    if (!searchInput || lessonCards.length === 0) {
        return;
    }

    function searchLessons() {
        const searchTerm = searchInput.value.trim().toLowerCase();

        let visibleCount = 0;

        lessonCards.forEach((card) => {
            const searchableText = `
                ${card.dataset.search || ""}
                ${card.textContent}
            `.toLowerCase();

            const matches = searchableText.includes(searchTerm);

            card.hidden = !matches;

            if (matches) {
                visibleCount++;
            }
        });

        if (searchFeedback) {
            searchFeedback.textContent = searchTerm
                ? `${visibleCount} lesson(s) found.`
                : "";
        }

        if (noResults) {
            noResults.hidden = visibleCount !== 0;
        }
    }

    if (searchForm) {
        searchForm.addEventListener("submit", (event) => {
            event.preventDefault();
            searchLessons();
        });
    }

    searchInput.addEventListener("input", searchLessons);
}


// ------------------------------------------------------
// 6. FIND LESSON INFORMATION
// ------------------------------------------------------

function findLesson(card) {
    const heading = card.querySelector("h3");

    if (!heading) {
        return null;
    }

    const title = heading.textContent.trim().toLowerCase();

    return lessons.find(
        (lesson) => lesson.title.toLowerCase() === title
    ) || null;
}


// ------------------------------------------------------
// 7. SAVE AND REMOVE LESSONS
// ------------------------------------------------------

function updateSaveButton(button, isSaved) {
    button.textContent = isSaved
        ? `✓ Saved — Remove`
        : `+ Save for Later`;

    button.setAttribute(
        "aria-label",
        `${isSaved ? "Remove" : "Save"} ${button.dataset.lessonTitle}`
    );
}


function updateSaveButtons() {
    const savedLessons = getStoredData(SAVED_LESSONS_KEY);

    const buttons = document.querySelectorAll(".save-lesson-button");

    buttons.forEach((button) => {
        const isSaved = savedLessons.includes(button.dataset.lessonId);

        updateSaveButton(button, isSaved);
    });
}


function saveLesson(lessonId) {
    const savedLessons = getStoredData(SAVED_LESSONS_KEY);

    let updatedLessons;

    if (savedLessons.includes(lessonId)) {
        updatedLessons = savedLessons.filter(
            (id) => id !== lessonId
        );
    } else {
        updatedLessons = [...savedLessons, lessonId];
    }

    const saved = storeData(SAVED_LESSONS_KEY, updatedLessons);

    if (saved) {
        updateSaveButtons();
        renderSavedLessons();
    }
}


function createSaveButtons() {
    const lessonCards = document.querySelectorAll(".lesson-card");

    lessonCards.forEach((card) => {
        const lesson = findLesson(card);

        if (!lesson) {
            return;
        }

        if (card.querySelector(".save-lesson-button")) {
            return;
        }

        const button = document.createElement("button");

        button.type = "button";
        button.className = "save-lesson-button";
        button.dataset.lessonId = lesson.id;
        button.dataset.lessonTitle = lesson.title;

        button.addEventListener("click", () => {
            saveLesson(lesson.id);
        });

        card.appendChild(button);
    });

    updateSaveButtons();
}


// ------------------------------------------------------
// 8. DISPLAY SAVED LESSONS
// ------------------------------------------------------

function renderSavedLessons() {
    const popularLessons = document.querySelector("#popular-lessons");

    if (!popularLessons) {
        return;
    }

    const savedIds = getStoredData(SAVED_LESSONS_KEY);

    const savedLessonData = lessons.filter(
        (lesson) => savedIds.includes(lesson.id)
    );

    let savedSection = document.querySelector("#saved-lessons-section");

    if (savedLessonData.length === 0) {
        if (savedSection) {
            savedSection.remove();
        }

        return;
    }

    if (!savedSection) {
        savedSection = document.createElement("section");

        savedSection.id = "saved-lessons-section";
        savedSection.className = "saved-lessons container";

        popularLessons.insertAdjacentElement(
            "afterend",
            savedSection
        );
    }

    savedSection.innerHTML = "";

    const heading = document.createElement("div");
    heading.className = "section-heading";

    heading.innerHTML = `
        <p class="section-label">YOUR LEARNING LIST</p>
        <h2>Saved Lessons</h2>
        <p>Continue learning whenever you are ready.</p>
    `;

    const grid = document.createElement("div");
    grid.className = "lesson-grid";

    savedLessonData.forEach((lesson) => {
        const card = document.createElement("article");

        card.className = "saved-lesson-card";

        const title = document.createElement("h3");
        title.textContent = lesson.title;

        const details = document.createElement("p");
        details.textContent = `${lesson.category} | ${lesson.duration} minutes | ${lesson.level}`;

        const link = document.createElement("a");
        link.href = `lessons.html#${lesson.id}`;
        link.textContent = "Continue Learning";

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-saved-lesson";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {
            saveLesson(lesson.id);
        });

        card.appendChild(title);
        card.appendChild(details);
        card.appendChild(link);
        card.appendChild(removeButton);

        grid.appendChild(card);
    });

    savedSection.appendChild(heading);
    savedSection.appendChild(grid);
}


// ------------------------------------------------------
// 9. HELP FORM
// ------------------------------------------------------

function initializeHelpForm() {
    const helpForm = document.querySelector("#help-form");
    const formFeedback = document.querySelector("#form-feedback");

    if (!helpForm) {
        return;
    }

    helpForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!helpForm.checkValidity()) {
            helpForm.reportValidity();
            return;
        }

        const formData = new FormData(helpForm);

        const question = {
            name: String(formData.get("full-name") || "").trim(),
            email: String(formData.get("email") || "").trim(),
            topic: String(formData.get("topic") || "").trim(),
            message: String(formData.get("message") || "").trim(),
            date: new Date().toISOString()
        };

        if (
            !question.name ||
            !question.email ||
            !question.topic ||
            !question.message
        ) {
            if (formFeedback) {
                formFeedback.textContent = `Please complete all required fields.`;
            }

            return;
        }

        const savedQuestions = getStoredData(QUESTIONS_KEY);

        savedQuestions.push(question);

        const saved = storeData(QUESTIONS_KEY, savedQuestions);

        if (saved) {
            if (formFeedback) {
                formFeedback.textContent =
                    `Thank you, ${question.name}! Your question has been saved in this browser.`;
            }

            helpForm.reset();

        } else {
            if (formFeedback) {
                formFeedback.textContent =
                    `Your question could not be saved. Please try again.`;
            }
        }
    });
}


// ------------------------------------------------------
// 10. AUTOMATIC FOOTER YEAR
// ------------------------------------------------------

function updateFooterYear() {
    const yearElement = document.querySelector("#current-year");

    if (yearElement) {
        yearElement.textContent = `${new Date().getFullYear()}`;
    }
}


// ------------------------------------------------------
// 11. START THE WEBSITE
// ------------------------------------------------------

function initializeWebsite() {
    initializeNavigation();
    initializeSearch();
    createSaveButtons();
    renderSavedLessons();
    initializeHelpForm();
    updateFooterYear();
}


// Run after the HTML document has loaded.
initializeWebsite();