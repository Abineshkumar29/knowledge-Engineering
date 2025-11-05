#!/usr/bin/env python3
"""
Book Recommendation System Web Server
No external modules required - uses only Python standard library
"""

import http.server
import socketserver
import json
import urllib.parse
from rules.engine import RuleEngine

class BookRecommendationHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        # Initialize the rule engine with our book dataset
        self.engine = RuleEngine("book_dataset.json")
        super().__init__(*args, **kwargs)
    
    def do_GET(self):
        """Handle GET requests - serve static files"""
        if self.path == '/':
            self.path = '/index.html'
        return http.server.SimpleHTTPRequestHandler.do_GET(self)
    
    def do_POST(self):
        """Handle POST requests for book recommendations"""
        if self.path == '/recommend':
            self.handle_recommendation()
        else:
            self.send_error(404, "Endpoint not found")
    
    def handle_recommendation(self):
        """Process book recommendation request"""
        try:
            # Get the content length
            content_length = int(self.headers['Content-Length'])
            # Read the POST data
            post_data = self.rfile.read(content_length)
            # Parse the JSON data
            data = json.loads(post_data.decode('utf-8'))
            
            # Extract filter parameters
            genre = data.get('genre', '')
            level = data.get('level', '')
            language = data.get('language', '')
            length = data.get('length', '')
            
            # Get recommendations from the rule engine
            recommendations = self.engine.recommend(genre, level, language, length)
            
            # Send successful response
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            response = {
                'status': 'success',
                'count': len(recommendations),
                'books': recommendations
            }
            
            self.wfile.write(json.dumps(response).encode('utf-8'))
            
        except Exception as e:
            # Send error response
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            
            error_response = {
                'status': 'error',
                'message': str(e)
            }
            
            self.wfile.write(json.dumps(error_response).encode('utf-8'))

def run_server(port=8000):
    """Run the web server"""
    with socketserver.TCPServer(("", port), BookRecommendationHandler) as httpd:
        print(f"🚀 Book Recommendation System running at http://localhost:{port}")
        print("📚 Serving AI-powered book recommendations...")
        print("Press Ctrl+C to stop the server")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n🛑 Server stopped")

if __name__ == "__main__":
    run_server()