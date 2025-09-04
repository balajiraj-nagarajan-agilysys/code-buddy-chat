from flask import Flask, request, jsonify, Response, stream_with_context
from flask_cors import CORS
import json
import time
from datetime import datetime
from chatpot import chatbot

app = Flask(__name__)
CORS(app)

def generate_id():
    """Generate a unique message ID"""
    return f"msg_{int(time.time() * 1000)}"

@app.route('/api/chat', methods=['POST'])
def chat():
    """Handle chat messages with JSON response"""
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({'error': 'Invalid request format'}), 400
        
        user_message = data['message']
        
        # Get response from chatbot
        bot_response = chatbot(user_message)
        
        # Create properly formatted response
        response_message = {
            'id': generate_id(),
            'content': bot_response,
            'role': 'assistant',
            'timestamp': datetime.now().isoformat(),
            'isStreaming': False,
            'isComplete': True
        }
        
        return jsonify(response_message)
        
    except Exception as e:
        print(f"Chat error: {str(e)}")
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500

@app.route('/api/chat/stream', methods=['POST'])
def chat_stream():
    """Handle chat messages with Server-Sent Events streaming"""
    try:
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({'error': 'Invalid request format'}), 400
        
        user_message = data['message']
        
        def generate():
            try:
                # Get response from chatbot
                bot_response = chatbot(user_message)
                
                # Simulate streaming by sending chunks
                message_id = generate_id()
                words = bot_response.split()
                
                # Send initial message structure
                initial_message = {
                    'id': message_id,
                    'content': '',
                    'role': 'assistant',
                    'timestamp': datetime.now().isoformat(),
                    'isStreaming': True,
                    'isComplete': False
                }
                
                yield f"data: {json.dumps(initial_message)}\n\n"
                
                # Stream words with delay to simulate real streaming
                current_content = ""
                for i, word in enumerate(words):
                    current_content += word + " "
                    
                    chunk_message = {
                        'id': message_id,
                        'content': current_content.strip(),
                        'role': 'assistant',
                        'timestamp': datetime.now().isoformat(),
                        'isStreaming': True,
                        'isComplete': False
                    }
                    
                    yield f"data: {json.dumps(chunk_message)}\n\n"
                    time.sleep(0.05)  # Small delay for streaming effect
                
                # Send final message
                final_message = {
                    'id': message_id,
                    'content': current_content.strip(),
                    'role': 'assistant',
                    'timestamp': datetime.now().isoformat(),
                    'isStreaming': False,
                    'isComplete': True
                }
                
                yield f"data: {json.dumps(final_message)}\n\n"
                yield "data: [DONE]\n\n"
                
            except Exception as e:
                error_message = {
                    'error': True,
                    'message': f"Error generating response: {str(e)}"
                }
                yield f"data: {json.dumps(error_message)}\n\n"
        
        return Response(
            stream_with_context(generate()),
            mimetype='text/event-stream',
            headers={
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST'
            }
        )
        
    except Exception as e:
        print(f"Stream error: {str(e)}")
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })

@app.route('/api/models', methods=['GET'])
def models():
    """Get available models"""
    return jsonify({
        'models': [
            {
                'id': 'gemini-2.5-flash-lite',
                'name': 'Gemini 2.5 Flash Lite',
                'description': 'Fast and efficient language model'
            }
        ]
    })

if __name__ == '__main__':
    print("Starting Code Buffy Flask API...")
    print("API will be available at: http://localhost:5000")
    print("Health check: http://localhost:5000/api/health")
    print("Chat endpoint: http://localhost:5000/api/chat")
    print("Stream endpoint: http://localhost:5000/api/chat/stream")
    app.run(debug=True, port=5000, host='0.0.0.0')