from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
import requests
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.secret_key = 'movie-reviews-secret-key-2024'

# Configuración del backend
BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:5000')
API_BASE_URL = f'{BACKEND_URL}/api/reviews'

# Datos de películas de ejemplo CON IMÁGENES REALES
MOVIES = [
    {
        'id': '1',
        'title': 'The Shawshank Redemption',
        'year': 1994,
        'genre': 'Drama',
        'description': 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
        'poster': 'https://m.media-amazon.com/images/M/MV5BNDE3ODcxYzMtY2YzZC00NmNlLWJiNDMtZDViZWM2MzIxZDYwXkEyXkFqcGdeQXVyNjAwNDUxODI@._V1_.jpg'
    },
    {
        'id': '2',
        'title': 'The Godfather',
        'year': 1972,
        'genre': 'Crime, Drama',
        'description': 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.',
        'poster': 'https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_.jpg'
    },
    {
        'id': '3',
        'title': 'The Dark Knight',
        'year': 2008,
        'genre': 'Action, Crime, Drama',
        'description': 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.',
        'poster': 'https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_.jpg'
    },
    {
        'id': '4',
        'title': 'Pulp Fiction',
        'year': 1994,
        'genre': 'Crime, Drama',
        'description': 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
        'poster': 'https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItYzJjNDymmYzgyZjkXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_.jpg'
    },
    {
        'id': '5',
        'title': 'Forrest Gump',
        'year': 1994,
        'genre': 'Drama, Romance',
        'description': 'The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man.',
        'poster': 'https://m.media-amazon.com/images/M/MV5BNWIwODRlZTUtY2U3ZS00Yzg1LWJhNzYtMmZiYmEyNmU1NjMzXkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_.jpg'
    },
    {
        'id': '6',
        'title': 'Inception',
        'year': 2010,
        'genre': 'Action, Sci-Fi, Thriller',
        'description': 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
        'poster': 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_.jpg'
    },
    {
        'id': '7',
        'title': 'The Matrix',
        'year': 1999,
        'genre': 'Action, Sci-Fi',
        'description': 'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.',
        'poster': 'https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTVkLWI0MTEtMDllZjNkYzNjNTc4L2ltYWdlXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_.jpg'
    },
    {
        'id': '8',
        'title': 'Goodfellas',
        'year': 1990,
        'genre': 'Biography, Crime, Drama',
        'description': 'The story of Henry Hill and his life in the mob, covering his relationship with his wife Karen Hill and his mob partners Jimmy Conway and Tommy DeVito.',
        'poster': 'https://m.media-amazon.com/images/M/MV5BY2NkZjEzMDgtN2RjYy00YzM1LWI4ZmQtMjIwYjFjNmI3ZGEwXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_.jpg'
    }
]

def get_movie_by_id(movie_id):
    """Obtener película por ID"""
    return next((movie for movie in MOVIES if movie['id'] == movie_id), None)

def fetch_reviews(movie_id=None):
    """Obtener reseñas del backend"""
    try:
        if movie_id:
            response = requests.get(f'{API_BASE_URL}/{movie_id}')
        else:
            response = requests.get(API_BASE_URL)
        
        if response.status_code == 200:
            data = response.json()
            return data['data'] if data['success'] else []
        return []
    except requests.exceptions.RequestException as e:
        print(f'Error fetching reviews: {e}')
        return []

def calculate_average_rating(reviews):
    """Calcular rating promedio"""
    if not reviews:
        return 0
    total = sum(review['rating'] for review in reviews)
    return round(total / len(reviews), 1)

@app.route('/')
def index():
    """Página principal - Lista de películas"""
    try:
        # Obtener todas las reseñas para mostrar conteos
        all_reviews = fetch_reviews()
        
        # Agregar información de reseñas a cada película
        for movie in MOVIES:
            movie_reviews = [r for r in all_reviews if r['movieId'] == movie['id']]
            movie['review_count'] = len(movie_reviews)
            movie['average_rating'] = calculate_average_rating(movie_reviews)
        
        return render_template('index.html', movies=MOVIES)
    except Exception as e:
        flash(f'Error loading movies: {str(e)}', 'error')
        return render_template('index.html', movies=MOVIES)

@app.route('/movie/<movie_id>')
def movie_detail(movie_id):
    """Detalle de película y sus reseñas"""
    movie = get_movie_by_id(movie_id)
    if not movie:
        flash('Movie not found', 'error')
        return redirect(url_for('index'))
    
    reviews = fetch_reviews(movie_id)
    average_rating = calculate_average_rating(reviews)
    
    return render_template('movie.html', 
                         movie=movie, 
                         reviews=reviews, 
                         average_rating=average_rating)

@app.route('/add_review', methods=['POST'])
def add_review():
    """Agregar nueva reseña"""
    try:
        movie_id = request.form.get('movieId')
        username = request.form.get('username')
        text = request.form.get('text')
        rating = int(request.form.get('rating'))
        
        movie = get_movie_by_id(movie_id)
        if not movie:
            flash('Movie not found', 'error')
            return redirect(url_for('index'))
        
        # Validaciones
        if not username or not text:
            flash('Username and review text are required', 'error')
            return redirect(url_for('movie_detail', movie_id=movie_id))
        
        if rating < 1 or rating > 5:
            flash('Rating must be between 1 and 5', 'error')
            return redirect(url_for('movie_detail', movie_id=movie_id))
        
        # Enviar al backend
        review_data = {
            'movieId': movie_id,
            'movieTitle': movie['title'],
            'username': username,
            'text': text,
            'rating': rating
        }
        
        response = requests.post(API_BASE_URL, json=review_data)
        
        if response.status_code == 201:
            flash('Review added successfully!', 'success')
        else:
            flash('Error adding review', 'error')
            
    except Exception as e:
        flash(f'Error: {str(e)}', 'error')
    
    return redirect(url_for('movie_detail', movie_id=movie_id))

@app.route('/edit_review/<review_id>', methods=['POST'])
def edit_review(review_id):
    """Editar reseña existente"""
    try:
        text = request.form.get('text')
        rating = int(request.form.get('rating'))
        movie_id = request.form.get('movieId')
        
        if not text:
            flash('Review text is required', 'error')
            return redirect(url_for('movie_detail', movie_id=movie_id))
        
        if rating < 1 or rating > 5:
            flash('Rating must be between 1 and 5', 'error')
            return redirect(url_for('movie_detail', movie_id=movie_id))
        
        # Enviar al backend
        update_data = {
            'text': text,
            'rating': rating
        }
        
        response = requests.put(f'{API_BASE_URL}/{review_id}', json=update_data)
        
        if response.status_code == 200:
            flash('Review updated successfully!', 'success')
        else:
            flash('Error updating review', 'error')
            
    except Exception as e:
        flash(f'Error: {str(e)}', 'error')
    
    return redirect(url_for('movie_detail', movie_id=movie_id))

@app.route('/delete_review/<review_id>', methods=['POST'])
def delete_review(review_id):
    """Eliminar reseña"""
    try:
        movie_id = request.form.get('movieId')
        
        response = requests.delete(f'{API_BASE_URL}/{review_id}')
        
        if response.status_code == 200:
            flash('Review deleted successfully!', 'success')
        else:
            flash('Error deleting review', 'error')
            
    except Exception as e:
        flash(f'Error: {str(e)}', 'error')
    
    return redirect(url_for('movie_detail', movie_id=movie_id))

if __name__ == '__main__':
    app.run(debug=True, port=8000, host='0.0.0.0')