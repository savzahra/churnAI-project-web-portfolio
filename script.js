import {
    getDocument,
    GlobalWorkerOptions
} from "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs";


// =========================
// PDF CONFIGURATION
// =========================

const PDF_PATH = "./assets/portfolio.pdf";


// =========================
// PDF.JS WORKER
// =========================

GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs";


// =========================
// DOM ELEMENTS
// =========================

const portfolio = document.getElementById("portfolio");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const currentPage = document.getElementById("currentPage");
const totalPages = document.getElementById("totalPages");

const loading = document.getElementById("loading");


// =========================
// VARIABLES
// =========================

let slides = [];
let currentIndex = 0;


// =========================
// LOAD PDF
// =========================

async function loadPDF() {

    try {

        const pdf = await getDocument(PDF_PATH).promise;

        const total = pdf.numPages;

        totalPages.textContent = formatNumber(total);

        // Render every page
        for (let pageNumber = 1; pageNumber <= total; pageNumber++) {

            const page = await pdf.getPage(pageNumber);

            const viewport = page.getViewport({
                scale: 1
            });

            const canvas = document.createElement("canvas");

            const context = canvas.getContext("2d");

            const containerWidth = window.innerWidth * 0.92;
            const containerHeight = window.innerHeight * 0.92;

            const scaleX = containerWidth / viewport.width;
            const scaleY = containerHeight / viewport.height;

            const scale = Math.min(scaleX, scaleY);

            const scaledViewport = page.getViewport({
                scale: scale
            });

            canvas.width = scaledViewport.width;
            canvas.height = scaledViewport.height;

            await page.render({
                canvasContext: context,
                viewport: scaledViewport
            }).promise;


            // Create slide
            const slide = document.createElement("div");

            slide.classList.add("slide");

            if (pageNumber === 1) {
                slide.classList.add("active");
            }

            slide.appendChild(canvas);

            portfolio.appendChild(slide);

            slides.push(slide);
        }


        // Update UI
        updateSlide();

        // Hide loading
        loading.classList.add("hidden");


    } catch (error) {

        console.error("Failed to load PDF:", error);

        loading.innerHTML = `
            <p>Failed to load portfolio.</p>
            <small>
                Please make sure portfolio.pdf exists inside
                assets/
            </small>
        `;
    }
}


// =========================
// CHANGE SLIDE
// =========================

function goToSlide(index) {

    if (index < 0 || index >= slides.length) {
        return;
    }

    slides[currentIndex].classList.remove("active");

    currentIndex = index;

    slides[currentIndex].classList.add("active");

    updateSlide();
}


// =========================
// UPDATE UI
// =========================

function updateSlide() {

    currentPage.textContent =
        formatNumber(currentIndex + 1);

    prevBtn.disabled =
        currentIndex === 0;

    nextBtn.disabled =
        currentIndex === slides.length - 1;
}


// =========================
// NUMBER FORMAT
// =========================

function formatNumber(number) {

    return String(number).padStart(2, "0");

}


// =========================
// BUTTON NAVIGATION
// =========================

prevBtn.addEventListener("click", () => {

    goToSlide(currentIndex - 1);

});


nextBtn.addEventListener("click", () => {

    goToSlide(currentIndex + 1);

});


// =========================
// KEYBOARD NAVIGATION
// =========================

document.addEventListener("keydown", (event) => {

    if (event.key === "ArrowRight") {

        goToSlide(currentIndex + 1);

    }

    if (event.key === "ArrowLeft") {

        goToSlide(currentIndex - 1);

    }

});


// =========================
// MOUSE WHEEL NAVIGATION
// =========================

let wheelLocked = false;

document.addEventListener("wheel", (event) => {

    if (wheelLocked) return;

    wheelLocked = true;


    if (event.deltaY > 0) {

        goToSlide(currentIndex + 1);

    } else {

        goToSlide(currentIndex - 1);

    }


    setTimeout(() => {

        wheelLocked = false;

    }, 700);

}, {
    passive: true
});


// =========================
// TOUCH / SWIPE
// =========================

let touchStartX = 0;
let touchEndX = 0;

document.addEventListener("touchstart", (event) => {

    touchStartX = event.changedTouches[0].screenX;

});


document.addEventListener("touchend", (event) => {

    touchEndX = event.changedTouches[0].screenX;

    handleSwipe();

});


function handleSwipe() {

    const difference = touchStartX - touchEndX;

    const threshold = 50;

    if (Math.abs(difference) < threshold) {
        return;
    }

    if (difference > 0) {

        // Swipe left
        goToSlide(currentIndex + 1);

    } else {

        // Swipe right
        goToSlide(currentIndex - 1);

    }

}


// =========================
// START
// =========================

loadPDF();