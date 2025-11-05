"""
Rule Engine for Book Recommendations
Pure Python - no external dependencies
"""

import json
import os

class RuleEngine:
    def __init__(self, knowledge_file):
        """Initialize the rule engine with book data"""
        self.books = self.load_books(knowledge_file)
    
    def load_books(self, knowledge_file):
        """Load books from JSON file"""
        try:
            # Handle both relative and absolute paths
            if not os.path.exists(knowledge_file):
                # Try from current directory
                knowledge_file = os.path.join(os.path.dirname(__file__), '..', knowledge_file)
            
            with open(knowledge_file, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading books: {e}")
            return []
    
    def recommend(self, genre, level, language=None, length=None):
        """
        Recommend books based on user preferences
        
        Args:
            genre: Book genre to filter by
            level: Difficulty level (beginner/intermediate/advanced)
            language: Language filter (optional)
            length: Book length filter (optional)
        
        Returns:
            List of matching books
        """
        recommendations = []
        
        for book in self.books:
            # Convert all values to lowercase for case-insensitive matching
            book_genre = book.get("genre", "").lower()
            book_level = book.get("level", "").lower()
            book_language = book.get("language", "").lower()
            book_length = book.get("length", "").lower()
            
            # Apply filters
            genre_match = not genre or genre.lower() in book_genre
            level_match = not level or level.lower() == book_level
            language_match = not language or language.lower() in book_language
            length_match = not length or length.lower() == book_length
            
            if genre_match and level_match and language_match and length_match:
                recommendations.append(book)
        
        # Sort by title for consistent results
        recommendations.sort(key=lambda x: x.get("title", ""))
        
        return recommendations
    
    def get_all_genres(self):
        """Get all available genres"""
        genres = set()
        for book in self.books:
            genres.add(book.get("genre", "").title())
        return sorted(genres)
    
    def get_all_languages(self):
        """Get all available languages"""
        languages = set()
        for book in self.books:
            languages.add(book.get("language", "").title())
        return sorted(languages)

# Test function
def test_engine():
    """Test the rule engine"""
    engine = RuleEngine("book_dataset.json")
    
    print("Testing Rule Engine...")
    print(f"Loaded {len(engine.books)} books")
    
    # Test recommendation
    results = engine.recommend("fiction", "beginner", "english", "short")
    print(f"Found {len(results)} books matching criteria")
    
    if results:
        print("Sample result:")
        print(f"Title: {results[0]['title']}")
        print(f"Author: {results[0]['author']}")
        print(f"Genre: {results[0]['genre']}")

if __name__ == "__main__":
    test_engine()