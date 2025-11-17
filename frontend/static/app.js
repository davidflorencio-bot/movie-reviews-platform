// JavaScript para la Plataforma de Reseñas de Películas

document.addEventListener('DOMContentLoaded', function() {
    console.log('Plataforma de Reseñas de Películas cargada');
    
    // Inicializar tooltips de Bootstrap
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    const tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Mejorar interacción de inputs de rating
    initializeRatingInputs();
    
    // Validación de formularios
    initializeFormValidation();
    
    // Auto-cerrar alertas después de 5 segundos
    autoDismissAlerts();
});

function initializeRatingInputs() {
    const ratingInputs = document.querySelectorAll('.rating-input');
    
    ratingInputs.forEach(container => {
        const stars = container.querySelectorAll('.star-label');
        
        stars.forEach(star => {
            star.addEventListener('mouseenter', function() {
                const rating = parseInt(this.htmlFor.replace('star', ''));
                highlightStars(container, rating);
            });
            
            star.addEventListener('mouseleave', function() {
                const checked = container.querySelector('input:checked');
                if (checked) {
                    const rating = parseInt(checked.value);
                    highlightStars(container, rating);
                } else {
                    resetStars(container);
                }
            });
        });
    });
}

function highlightStars(container, rating) {
    const stars = container.querySelectorAll('.star-label');
    stars.forEach(star => {
        const starRating = parseInt(star.htmlFor.replace('star', ''));
        if (starRating <= rating) {
            star.style.color = '#ffc107';
        } else {
            star.style.color = '#ddd';
        }
    });
}

function resetStars(container) {
    const stars = container.querySelectorAll('.star-label');
    stars.forEach(star => {
        star.style.color = '#ddd';
    });
}

function initializeFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const requiredFields = this.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    highlightInvalidField(field);
                } else {
                    removeInvalidHighlight(field);
                }
            });
            
            // Validar rating si está presente
            const ratingInputs = this.querySelectorAll('input[name="rating"]');
            if (ratingInputs.length > 0) {
                const ratingSelected = Array.from(ratingInputs).some(input => input.checked);
                if (!ratingSelected) {
                    isValid = false;
                    const ratingContainer = this.querySelector('.rating-input');
                    if (ratingContainer) {
                        ratingContainer.style.border = '2px solid #dc3545';
                        ratingContainer.style.borderRadius = '5px';
                        ratingContainer.style.padding = '5px';
                    }
                }
            }
            
            if (!isValid) {
                e.preventDefault();
                showToast('Por favor completa todos los campos requeridos correctamente.', 'error');
            }
        });
    });
}

function highlightInvalidField(field) {
    field.style.borderColor = '#dc3545';
    field.style.boxShadow = '0 0 0 0.2rem rgba(220,53,69,0.25)';
}

function removeInvalidHighlight(field) {
    field.style.borderColor = '';
    field.style.boxShadow = '';
}

function autoDismissAlerts() {
    const alerts = document.querySelectorAll('.alert');
    
    alerts.forEach(alert => {
        setTimeout(() => {
            if (alert.parentNode) {
                const bsAlert = new bootstrap.Alert(alert);
                bsAlert.close();
            }
        }, 5000);
    });
}

// Sistema de notificaciones Toast
function showToast(message, type = 'info') {
    // Crear contenedor de toasts si no existe
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }
    
    const toastId = 'toast-' + Date.now();
    const bgClass = type === 'error' ? 'bg-danger' : 
                   type === 'success' ? 'bg-success' : 
                   type === 'warning' ? 'bg-warning' : 'bg-info';
    
    const toastHTML = `
        <div id="${toastId}" class="toast align-items-center text-white ${bgClass} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, { delay: 4000 });
    toast.show();
    
    // Remover toast del DOM después de ocultarse
    toastElement.addEventListener('hidden.bs.toast', function () {
        toastElement.remove();
    });
}

// Funciones de API para futuras implementaciones AJAX
const MovieAPI = {
    async getMovies() {
        try {
            const response = await fetch('/api/movies');
            return await response.json();
        } catch (error) {
            console.error('Error fetching movies:', error);
            return [];
        }
    },
    
    async getMovieReviews(movieId) {
        try {
            const response = await fetch(`/api/movie/${movieId}/reviews`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching reviews:', error);
            return [];
        }
    },
    
    async submitReview(reviewData) {
        try {
            const response = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(reviewData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error submitting review:', error);
            return { success: false, error: error.message };
        }
    }
};

// Exportar para acceso global si es necesario
window.MovieAPI = MovieAPI;
window.showToast = showToast;