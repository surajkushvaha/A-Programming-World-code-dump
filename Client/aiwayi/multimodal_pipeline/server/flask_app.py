import os
import uuid
import queue
import threading
import json
from typing import Dict, Any
from flask import Flask, request, jsonify, Response

from ..core.processor import process_file
from ..services.llm_service import (
    call_gemini, get_ollama_models, OLLAMA_AVAILABLE, 
    get_recommended_models, get_model_pull_commands
)
from ..config.settings import UPLOAD_DIR

def create_app():
    """Create and configure Flask application"""
    app = Flask(__name__)
    
    # Simple in-memory job store for demo (use durable queue in production)
    jobs: Dict[str, Dict[str, Any]] = {}
    
    @app.route('/models', methods=['GET'])
    def get_models():
        """Get available LLM models and recommendations"""
        current_models = get_ollama_models() if OLLAMA_AVAILABLE else []
        recommendations = get_recommended_models()
        
        models_info = {
            "ollama": {
                "available": OLLAMA_AVAILABLE,
                "models": current_models,
                "count": len(current_models)
            },
            "recommendations": recommendations,
            "pull_commands": {
                category: get_model_pull_commands(category) 
                for category in recommendations.keys()
            },
            "current_provider": os.environ.get('LLM_PROVIDER', 'auto'),
            "current_model": os.environ.get('OLLAMA_MODEL', 'auto-select'),
            "status": {
                "has_models": len(current_models) > 0,
                "needs_setup": not OLLAMA_AVAILABLE,
                "suggestions": []
            }
        }
        
        # Add setup suggestions
        if not OLLAMA_AVAILABLE:
            models_info["status"]["suggestions"].append("Start Ollama: ollama serve")
        elif len(current_models) == 0:
            models_info["status"]["suggestions"].append("Pull a model: ollama pull qwen2.5:7b")
        elif not any("qwen2.5" in m.lower() or "llama3.2" in m.lower() for m in current_models):
            models_info["status"]["suggestions"].append("Consider upgrading: ollama pull qwen2.5:7b")
        
        return jsonify(models_info)
    
    @app.route('/chat', methods=['POST'])
    def chat_route():
        """Handle text-based chat without file upload"""
        data = request.get_json()
        if not data or 'message' not in data:
            return jsonify({"error": "no message provided"}), 400
        
        message = data['message']
        system_prompt = data.get('system', "You are a helpful AI assistant.")
        model = data.get('model')  # Allow model selection per request
        
        # Temporarily set model if specified
        original_model = os.environ.get('OLLAMA_MODEL')
        if model:
            os.environ['OLLAMA_MODEL'] = model
        
        try:
            response = call_gemini(message, system=system_prompt)
            return jsonify({
                "response": response,
                "message": message,
                "model_used": model or "auto-selected"
            })
        except Exception as e:
            return jsonify({"error": f"Chat failed: {str(e)}"}), 500
        finally:
            # Restore original model setting
            if model and original_model:
                os.environ['OLLAMA_MODEL'] = original_model
            elif model and not original_model:
                os.environ.pop('OLLAMA_MODEL', None)
    
    @app.route('/upload', methods=['POST'])
    def upload_route():
        """Handle file upload with optional chat message"""
        f = request.files.get('file')
        message = request.form.get('message', '')  # Optional chat message with file
        
        if not f:
            return jsonify({"error": "no file provided"}), 400
        
        uid = str(uuid.uuid4())
        save_path = os.path.join(UPLOAD_DIR, f"{uid}_{f.filename}")
        f.save(save_path)
        
        jobs[uid] = {
            "status": "queued", 
            "file": save_path,
            "message": message,
            "updates": queue.Queue()
        }
        
        # Start background thread to process
        t = threading.Thread(target=background_process_job, args=(uid, jobs))
        t.daemon = True
        t.start()
        
        return jsonify({"job_id": uid}), 202
    
    @app.route('/events/<job_id>')
    def events(job_id):
        def gen():
            q = jobs.get(job_id, {}).get('updates')
            if q is None:
                yield 'event: error\ndata: no such job\n\n'
                return
            
            while True:
                try:
                    ev = q.get(timeout=60)
                    yield f'event: update\ndata: {json.dumps(ev)}\n\n'
                    if ev.get('final'):
                        break
                except Exception:
                    # heartbeat
                    yield 'event: ping\ndata: {}\n\n'
        
        return Response(gen(), mimetype='text/event-stream')
    
    @app.route('/result/<job_id>')
    def get_result(job_id):
        job = jobs.get(job_id)
        if not job:
            return jsonify({"error": "no such job"}), 404
        
        if 'result' not in job:
            return jsonify({"status": job.get('status')}), 202
        
        return jsonify(job['result'])
    
    @app.route('/web')
    def web_ui():
        return get_frontend_html()
    
    @app.route('/')
    def index():
        return jsonify({
            "message": "Multimodal Processing Pipeline API with Chat",
            "endpoints": {
                "chat": "/chat (POST: {message, system?, model?})",
                "models": "/models (GET: list available models)",
                "upload": "/upload (POST: file + optional message)",
                "events": "/events/<job_id>",
                "result": "/result/<job_id>",
                "web": "/web"
            },
            "ollama_status": "available" if OLLAMA_AVAILABLE else "not running",
            "available_models": get_ollama_models() if OLLAMA_AVAILABLE else []
        })
    
    return app

def background_process_job(job_id: str, jobs: Dict[str, Dict[str, Any]]):
    """Background job processing function"""
    job = jobs.get(job_id)
    if not job:
        return
    
    job['status'] = 'processing'
    q = job['updates']
    
    def stream_cb(name, payload):
        q.put({'event': name, 'payload': payload})
    
    try:
        q.put({'event': 'started', 'payload': {'file': job['file']}})
        
        # Process the file
        res = process_file(job['file'], stream_callback=stream_cb)
        
        # If user provided a message with the file, add conversational context
        if job.get('message'):
            user_message = job['message']
            file_content = res.get('text', 'No text extracted from file')
            
            # Create a contextual prompt
            contextual_prompt = f"""
            User uploaded a file and asked: "{user_message}"
            
            File content extracted:
            {file_content}
            
            Please respond to the user's question about this file content.
            """
            
            conversational_response = call_gemini(contextual_prompt)
            res['conversational_response'] = conversational_response
            res['user_message'] = user_message
        
        q.put({'event': 'completed', 'payload': res, 'final': True})
        job['result'] = res
        job['status'] = 'done'
    except Exception as e:
        q.put({'event': 'error', 'payload': {'error': str(e)}, 'final': True})
        job['status'] = 'error'

def get_frontend_html() -> str:
    """Return the frontend HTML"""
    return '''
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Multimodal AI Assistant</title>
  <style>
    body{font-family:system-ui,Segoe UI,Roboto,Arial;margin:24px;background:#f5f5f5}
    .container{max-width:800px;margin:0 auto;background:white;padding:24px;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,0.1)}
    .chat-container{border:1px solid #ddd;border-radius:8px;height:300px;overflow-y:auto;padding:16px;margin:16px 0;background:#fafafa}
    .message{margin:8px 0;padding:8px 12px;border-radius:6px}
    .user{background:#007bff;color:white;text-align:right}
    .assistant{background:#e9ecef;color:#333}
    .file-upload{border:2px dashed #ddd;padding:20px;text-align:center;border-radius:8px;margin:16px 0}
    .file-upload.dragover{border-color:#007bff;background:#f8f9ff}
    input,textarea,button{margin:8px 0;padding:8px 12px;border:1px solid #ddd;border-radius:4px;font-size:14px}
    button{background:#007bff;color:white;cursor:pointer;border:none}
    button:hover{background:#0056b3}
    textarea{width:100%;min-height:60px;resize:vertical}
    .status{padding:8px;margin:8px 0;border-radius:4px;font-size:12px}
    .success{background:#d4edda;color:#155724}
    .error{background:#f8d7da;color:#721c24}
    .info{background:#d1ecf1;color:#0c5460}
    .tabs{display:flex;margin-bottom:16px}
    .tab{padding:8px 16px;cursor:pointer;border:1px solid #ddd;background:#f8f9fa}
    .tab.active{background:#007bff;color:white}
  </style>
</head>
<body>
  <div class="container">
    <h1>🤖 Multimodal AI Assistant</h1>
    
    <div class="tabs">
      <div class="tab active" onclick="switchTab('chat')">💬 Chat</div>
      <div class="tab" onclick="switchTab('file')">📁 File Upload</div>
    </div>

    <!-- Chat Tab -->
    <div id="chat-tab">
      <div class="chat-container" id="chat-messages"></div>
      <div style="display:flex;gap:8px;align-items:center;margin:8px 0">
        <select id="model-select" style="flex:0 0 200px">
          <option value="">Auto-select</option>
        </select>
        <span id="model-status" style="font-size:12px;color:#666"></span>
      </div>
      <textarea id="chat-input" placeholder="Ask me anything..."></textarea>
      <button onclick="sendMessage()">Send Message</button>
    </div>

    <!-- File Upload Tab -->
    <div id="file-tab" style="display:none">
      <div class="file-upload" ondrop="dropHandler(event)" ondragover="dragOverHandler(event)" ondragleave="dragLeaveHandler(event)">
        <input id="file-input" type="file" style="display:none" />
        <p>📎 Drag & drop files here or <button onclick="document.getElementById('file-input').click()">Browse</button></p>
        <p><small>Supports: Images, PDFs, Videos, Audio, Text files</small></p>
      </div>
      <textarea id="file-message" placeholder="Optional: Ask a question about the file..."></textarea>
      <button onclick="uploadFile()">Upload & Process</button>
    </div>

    <div id="status" class="status info" style="display:none">Ready</div>
  </div>

  <script>
    let currentTab = 'chat';
    let availableModels = [];
    
    // Load available models on page load
    async function loadModels() {
      try {
        const response = await fetch('/models');
        const data = await response.json();
        availableModels = data.ollama.models || [];
        
        const modelSelect = document.getElementById('model-select');
        const modelStatus = document.getElementById('model-status');
        
        // Clear existing options except auto-select
        modelSelect.innerHTML = '<option value="">Auto-select</option>';
        
        // Add Ollama models
        if (data.ollama.available && availableModels.length > 0) {
          availableModels.forEach(model => {
            const option = document.createElement('option');
            option.value = model;
            option.textContent = model;
            modelSelect.appendChild(option);
          });
          modelStatus.textContent = `Ollama: ${availableModels.length} models available`;
          modelStatus.style.color = '#28a745';
        } else {
          modelStatus.textContent = 'Ollama not running';
          modelStatus.style.color = '#dc3545';
        }
      } catch (error) {
        console.error('Failed to load models:', error);
        document.getElementById('model-status').textContent = 'Failed to load models';
      }
    }
    
    function switchTab(tab) {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelector(`[onclick="switchTab('${tab}')"]`).classList.add('active');
      
      document.getElementById('chat-tab').style.display = tab === 'chat' ? 'block' : 'none';
      document.getElementById('file-tab').style.display = tab === 'file' ? 'block' : 'none';
      currentTab = tab;
    }

    function addMessage(content, isUser = false) {
      const messages = document.getElementById('chat-messages');
      const div = document.createElement('div');
      div.className = `message ${isUser ? 'user' : 'assistant'}`;
      div.textContent = content;
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    }

    function showStatus(message, type = 'info') {
      const status = document.getElementById('status');
      status.textContent = message;
      status.className = `status ${type}`;
      status.style.display = 'block';
    }

    async function sendMessage() {
      const input = document.getElementById('chat-input');
      const modelSelect = document.getElementById('model-select');
      const message = input.value.trim();
      if (!message) return;

      const selectedModel = modelSelect.value;
      addMessage(message, true);
      input.value = '';
      
      showStatus(`Thinking${selectedModel ? ` (${selectedModel})` : ''}...`, 'info');

      try {
        const payload = { message };
        if (selectedModel) {
          payload.model = selectedModel;
        }
        
        const response = await fetch('/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        
        const data = await response.json();
        if (data.error) {
          addMessage(`Error: ${data.error}`, false);
          showStatus('Error occurred', 'error');
        } else {
          addMessage(data.response, false);
          showStatus(`Response received (${data.model_used})`, 'success');
        }
      } catch (error) {
        addMessage(`Error: ${error.message}`, false);
        showStatus('Connection error', 'error');
      }
    }

    function dragOverHandler(ev) {
      ev.preventDefault();
      ev.currentTarget.classList.add('dragover');
    }

    function dragLeaveHandler(ev) {
      ev.currentTarget.classList.remove('dragover');
    }

    function dropHandler(ev) {
      ev.preventDefault();
      ev.currentTarget.classList.remove('dragover');
      const files = ev.dataTransfer.files;
      if (files.length > 0) {
        document.getElementById('file-input').files = files;
        showStatus(`File selected: ${files[0].name}`, 'success');
      }
    }

    async function uploadFile() {
      const fileInput = document.getElementById('file-input');
      const messageInput = document.getElementById('file-message');
      
      if (!fileInput.files.length) {
        showStatus('Please select a file', 'error');
        return;
      }

      const formData = new FormData();
      formData.append('file', fileInput.files[0]);
      if (messageInput.value.trim()) {
        formData.append('message', messageInput.value.trim());
      }

      showStatus('Uploading and processing...', 'info');

      try {
        const response = await fetch('/upload', {
          method: 'POST',
          body: formData
        });
        
        const data = await response.json();
        if (data.job_id) {
          showStatus(`Processing job: ${data.job_id}`, 'info');
          watchJob(data.job_id);
        } else {
          showStatus('Upload failed', 'error');
        }
      } catch (error) {
        showStatus(`Upload error: ${error.message}`, 'error');
      }
    }

    function watchJob(jobId) {
      const eventSource = new EventSource(`/events/${jobId}`);
      
      eventSource.addEventListener('update', (event) => {
        const data = JSON.parse(event.data);
        showStatus(`Processing: ${data.event}`, 'info');
      });

      eventSource.addEventListener('completed', (event) => {
        const data = JSON.parse(event.data);
        showStatus('Processing completed!', 'success');
        
        // Switch to chat tab and show results
        switchTab('chat');
        
        if (data.payload.conversational_response) {
          addMessage(data.payload.user_message, true);
          addMessage(data.payload.conversational_response, false);
        } else if (data.payload.text) {
          addMessage(`File processed. Extracted text: ${data.payload.text.substring(0, 200)}...`, false);
          if (data.payload.semantic) {
            addMessage(`Analysis: ${data.payload.semantic}`, false);
          }
        }
        
        eventSource.close();
      });

      eventSource.onerror = () => {
        showStatus('Connection lost', 'error');
        eventSource.close();
      };
    }

    // Enter key support for chat
    document.getElementById('chat-input').addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });

    // File input change handler
    document.getElementById('file-input').addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        showStatus(`File selected: ${e.target.files[0].name}`, 'success');
      }
    });

    // Initial welcome message
    addMessage('Hello! I can help you with text conversations and analyze your files (images, PDFs, videos, audio). How can I assist you today?', false);
    
    // Load available models
    loadModels();
  </script>
</body>
</html>
'''
