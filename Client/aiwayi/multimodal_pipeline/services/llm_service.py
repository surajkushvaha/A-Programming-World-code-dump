import os
import json
import requests
from typing import Optional
from ..config.settings import (
    LLM_PROVIDER, 
    DEFAULT_OPENAI_MODEL, 
    DEFAULT_VERTEX_MODEL, 
    DEFAULT_VERTEX_LOCATION
)

# OpenAI imports
try:
    import openai
    OPENAI_AVAILABLE = True
except Exception:
    OPENAI_AVAILABLE = False

# Vertex AI imports
try:
    from google.cloud import aiplatform
    VERTEX_AVAILABLE = True
except Exception:
    VERTEX_AVAILABLE = False

# Hugging Face imports
try:
    from transformers import pipeline
    HF_AVAILABLE = True
except Exception:
    HF_AVAILABLE = False

# Ollama availability check
def check_ollama_available() -> bool:
    """Check if Ollama is running locally"""
    try:
        response = requests.get("http://localhost:11434/api/tags", timeout=5)
        return response.status_code == 200
    except:
        return False

def get_ollama_models() -> list:
    """Get list of available Ollama models"""
    try:
        response = requests.get("http://localhost:11434/api/tags", timeout=5)
        if response.status_code == 200:
            data = response.json()
            return [model['name'] for model in data.get('models', [])]
        return []
    except:
        return []

def select_best_ollama_model(available_models: list) -> str:
    """Select the best available model for the task"""
    # Priority order: Latest and best models first (updated for user's specific models)
    preferred_models = [
        # User's specific models (highest priority)
        'gpt-oss:20b', 'gpt-oss',           # User's GPT-OSS model
        'qwen3:8b', 'qwen3',                # User's Qwen3 model
        
        # Latest flagship models (2024-2025)
        'qwen2.5:latest', 'qwen2.5:72b', 'qwen2.5:32b', 'qwen2.5:14b', 'qwen2.5:7b', 'qwen2.5',
        'llama3.2:latest', 'llama3.2:90b', 'llama3.2:70b', 'llama3.2:11b', 'llama3.2:3b', 'llama3.2:1b', 'llama3.2',
        'llama3.1:latest', 'llama3.1:405b', 'llama3.1:70b', 'llama3.1:8b', 'llama3.1',
        
        # High-quality specialized models
        'deepseek-coder:latest', 'deepseek-coder:33b', 'deepseek-coder:6.7b', 'deepseek-coder',
        'codellama:latest', 'codellama:70b', 'codellama:34b', 'codellama:13b', 'codellama:7b', 'codellama',
        'wizard-coder:latest', 'wizard-coder:34b', 'wizard-coder:15b', 'wizard-coder',
        
        # Advanced reasoning models
        'mixtral:latest', 'mixtral:8x7b', 'mixtral:8x22b', 'mixtral',
        'neural-chat:latest', 'neural-chat:7b', 'neural-chat',
        'openchat:latest', 'openchat:7b', 'openchat',
        'starling-lm:latest', 'starling-lm:7b', 'starling-lm',
        
        # Fast and efficient models
        'phi3:latest', 'phi3:14b', 'phi3:3.8b', 'phi3',
        'gemma2:latest', 'gemma2:27b', 'gemma2:9b', 'gemma2:2b', 'gemma2',
        'llama3:latest', 'llama3:70b', 'llama3:8b', 'llama3',
        
        # Reliable fallbacks
        'mistral:latest', 'mistral:7b', 'mistral',
        'orca2:latest', 'orca2:13b', 'orca2:7b', 'orca2',
        'vicuna:latest', 'vicuna:33b', 'vicuna:13b', 'vicuna:7b', 'vicuna'
    ]
    
    print(f"Available models: {available_models}")
    
    for preferred in preferred_models:
        for available in available_models:
            # More flexible matching
            if preferred.lower() in available.lower() or available.lower().startswith(preferred.split(':')[0].lower()):
                print(f"Selected model: {available} (matched {preferred})")
                return available
    
    # If no preferred model found, return first available
    if available_models:
        print(f"No preferred model found, using: {available_models[0]}")
        return available_models[0]
    
    return 'gpt-oss:20b'  # Default to user's GPT-OSS model

def get_recommended_models() -> dict:
    """Get recommended models for different use cases"""
    return {
        "currently_installed": [
            "gpt-oss:20b",   # Your 20B parameter model - excellent for complex tasks
            "qwen3:8b"       # Your Qwen3 8B model - fast and capable
        ],
        "best_overall": [
            "gpt-oss:20b",      # Your installed model - excellent reasoning
            "qwen3:8b",         # Your installed model - fast and capable
            "qwen2.5:32b",      # Alibaba's latest, excellent reasoning
            "llama3.2:11b",     # Meta's latest multimodal
            "llama3.1:70b"      # Excellent for complex tasks
        ],
        "fastest": [
            "qwen3:8b",         # Your fast model
            "qwen2.5:7b",       # Fast and capable
            "llama3.2:3b",      # Very fast
            "phi3:3.8b",        # Microsoft's efficient model
            "gemma2:2b"         # Google's lightweight model
        ],
        "coding": [
            "gpt-oss:20b",         # Your large model - good for coding
            "deepseek-coder:33b",  # Best for coding
            "codellama:34b",       # Meta's code specialist
            "wizard-coder:15b"     # Microsoft's coding model
        ],
        "reasoning": [
            "gpt-oss:20b",     # Your 20B model - excellent reasoning
            "qwen2.5:72b",     # Best reasoning capabilities
            "mixtral:8x22b",   # Excellent logical reasoning
            "llama3.1:405b"    # Largest, most capable (if you have RAM!)
        ],
        "document_analysis": [
            "gpt-oss:20b",     # Your large model - excellent for documents
            "qwen3:8b",        # Your fast model for quick analysis
            "qwen2.5:14b",     # Great for document understanding
            "neural-chat:7b",  # Good conversational abilities
            "openchat:7b"      # Strong instruction following
        ]
    }

def get_model_pull_commands(category: str = "best_overall") -> list:
    """Get Ollama pull commands for recommended models"""
    recommendations = get_recommended_models()
    models = recommendations.get(category, recommendations["best_overall"])
    
    return [f"ollama pull {model}" for model in models]

OLLAMA_AVAILABLE = check_ollama_available()
OLLAMA_MODELS = get_ollama_models() if OLLAMA_AVAILABLE else []

def call_ollama(prompt: str, model: str = None, system: Optional[str] = None) -> str:
    """Call Ollama local LLM with automatic model selection"""
    if not OLLAMA_AVAILABLE:
        return '[ollama-not-running] Please start Ollama: ollama serve'
    
    # Auto-select best available model if none specified
    if model is None:
        available_models = get_ollama_models()
        if not available_models:
            return '[ollama-no-models] Please pull a model: ollama pull llama3.2'
        model = select_best_ollama_model(available_models)
        print(f"Auto-selected Ollama model: {model} from {len(available_models)} available")
    
    try:
        url = "http://localhost:11434/api/generate"
        
        # Build the full prompt with system context
        full_prompt = prompt
        if system:
            full_prompt = f"System: {system}\n\nUser: {prompt}\n\nAssistant:"
        
        data = {
            "model": model,
            "prompt": full_prompt,
            "stream": False,
            "options": {
                "temperature": 0.7,
                "top_p": 0.9,
                "top_k": 40,
                "num_ctx": 4096,  # Context window
            }
        }
        
        print(f"Calling Ollama with model: {model}")
        response = requests.post(url, json=data, timeout=60)
        
        if response.status_code == 200:
            result = response.json()
            response_text = result.get("response", "[ollama-no-response]")
            
            # Extract just the assistant's response if system prompt was used
            if system and "Assistant:" in response_text:
                response_text = response_text.split("Assistant:")[-1].strip()
            
            print(f"Ollama response length: {len(response_text)} chars")
            return response_text
        else:
            return f"[ollama-error: HTTP {response.status_code}] {response.text}"
    except requests.exceptions.Timeout:
        return f"[ollama-timeout] Model {model} took too long to respond"
    except Exception as e:
        return f"[ollama-error: {str(e)}]"

def call_huggingface_local(prompt: str, system: Optional[str] = None) -> str:
    """Call Hugging Face transformers locally"""
    if not HF_AVAILABLE:
        return '[huggingface-transformers-missing] pip install transformers torch'
    
    try:
        # Use a lightweight model for text generation
        generator = pipeline(
            "text-generation", 
            model="microsoft/DialoGPT-medium",
            max_length=200,
            do_sample=True,
            temperature=0.7
        )
        
        full_prompt = f"{system or 'You are a helpful document understanding assistant.'}\n\nUser: {prompt}\nAssistant:"
        
        result = generator(full_prompt, max_new_tokens=150)
        response = result[0]['generated_text']
        
        # Extract only the assistant's response
        if "Assistant:" in response:
            return response.split("Assistant:")[-1].strip()
        return response
        
    except Exception as e:
        return f"[huggingface-error: {str(e)}]"

def call_simple_fallback(prompt: str, system: Optional[str] = None) -> str:
    """Simple fallback that provides basic structured response"""
    text = prompt.lower()
    
    # Basic invoice/document field extraction
    if "extract" in text and ("invoice" in text or "document" in text):
        return json.dumps({
            "vendor_name": "Unable to extract - no LLM configured",
            "invoice_number": "N/A",
            "date": "N/A", 
            "total_amount": "N/A",
            "currency": "N/A",
            "line_items": [],
            "note": "Please configure an LLM service for semantic analysis"
        }, indent=2)
    
    # Basic text analysis
    return f"Basic analysis of provided text:\n- Length: {len(prompt)} characters\n- Contains numbers: {'Yes' if any(c.isdigit() for c in prompt) else 'No'}\n- Note: For detailed semantic analysis, please configure Ollama, Hugging Face, or cloud LLM service"
    """Call OpenAI API"""
    if not OPENAI_AVAILABLE:
        return '[openai-sdk-missing]'
    
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        return '[openai-api-key-missing]'
    
    openai.api_key = api_key
    model = os.environ.get('OPENAI_MODEL', DEFAULT_OPENAI_MODEL)
    
    try:
        resp = openai.ChatCompletion.create(
            model=model,
            messages=[
                {"role": "system", "content": system or "You are a helpful document understanding assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.0,
        )
        return resp['choices'][0]['message']['content']
    except Exception as e:
        return f"[openai-error: {str(e)}]"

def call_gemini_vertex(prompt: str, system: Optional[str] = None) -> str:
    """Call Google Vertex AI"""
    if not VERTEX_AVAILABLE:
        return '[vertex-sdk-missing]'
    
    project = os.environ.get('GOOGLE_CLOUD_PROJECT')
    location = os.environ.get('GOOGLE_CLOUD_LOCATION', DEFAULT_VERTEX_LOCATION)
    model = os.environ.get('VERTEX_MODEL', DEFAULT_VERTEX_MODEL)
    
    if not project:
        return '[google-cloud-project-missing]'
    
    try:
        aiplatform.init(project=project, location=location)
        client = aiplatform.gapic.PredictionServiceClient()
        name = f'projects/{project}/locations/{location}/models/{model}'
        instance = {"content": prompt}
        
        response = client.predict(endpoint=name, instances=[instance])
        
        if response and response.predictions:
            return str(response.predictions[0])
        return str(response)
    except Exception as e:
        return f"[vertex-error: {str(e)}]"

def call_gemini_openai(prompt: str, system: Optional[str] = None) -> str:
    """Call OpenAI API"""
    if not OPENAI_AVAILABLE:
        return '[openai-sdk-missing]'
    
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        return '[openai-api-key-missing]'
    
    openai.api_key = api_key
    model = os.environ.get('OPENAI_MODEL', DEFAULT_OPENAI_MODEL)
    
    try:
        resp = openai.ChatCompletion.create(
            model=model,
            messages=[
                {"role": "system", "content": system or "You are a helpful document understanding assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.0,
        )
        return resp['choices'][0]['message']['content']
    except Exception as e:
        return f"[openai-error: {str(e)}]"

def call_gemini_vertex(prompt: str, system: Optional[str] = None) -> str:
    """Call Google Vertex AI"""
    if not VERTEX_AVAILABLE:
        return '[vertex-sdk-missing]'
    
    project = os.environ.get('GOOGLE_CLOUD_PROJECT')
    location = os.environ.get('GOOGLE_CLOUD_LOCATION', DEFAULT_VERTEX_LOCATION)
    model = os.environ.get('VERTEX_MODEL', DEFAULT_VERTEX_MODEL)
    
    if not project:
        return '[google-cloud-project-missing]'
    
    try:
        aiplatform.init(project=project, location=location)
        client = aiplatform.gapic.PredictionServiceClient()
        name = f'projects/{project}/locations/{location}/models/{model}'
        instance = {"content": prompt}
        
        response = client.predict(endpoint=name, instances=[instance])
        
        if response and response.predictions:
            return str(response.predictions[0])
        return str(response)
    except Exception as e:
        return f"[vertex-error: {str(e)}]"

def call_gemini(prompt: str, system: Optional[str] = None) -> str:
    """
    Main LLM call function - routes to appropriate provider
    Priority: ollama > huggingface > openai > vertex > fallback
    """
    provider = os.environ.get('LLM_PROVIDER', LLM_PROVIDER)
    
    # Print available Ollama models for debugging
    if OLLAMA_AVAILABLE:
        models = get_ollama_models()
        print(f"Ollama is available with {len(models)} models: {models}")
    
    # Try open-source options first
    if provider == 'ollama' or (provider == 'auto' and OLLAMA_AVAILABLE):
        model = os.environ.get('OLLAMA_MODEL')  # Allow model override
        return call_ollama(prompt, model=model, system=system)
    
    if provider == 'huggingface' or (provider == 'auto' and HF_AVAILABLE and not OLLAMA_AVAILABLE):
        return call_huggingface_local(prompt, system=system)
    
    # Fallback to cloud providers
    if provider == 'vertex':
        return call_gemini_vertex(prompt, system)
    elif provider == 'openai':
        return call_gemini_openai(prompt, system)
    else:
        # Auto-detect best available option
        if OLLAMA_AVAILABLE:
            print("Auto-selecting Ollama for LLM processing")
            return call_ollama(prompt, system=system)
        elif HF_AVAILABLE:
            print("Auto-selecting Hugging Face for LLM processing")
            return call_huggingface_local(prompt, system=system)
        elif OPENAI_AVAILABLE and os.environ.get('OPENAI_API_KEY'):
            print("Auto-selecting OpenAI for LLM processing")
            return call_gemini_openai(prompt, system)
        elif VERTEX_AVAILABLE and os.environ.get('GOOGLE_CLOUD_PROJECT'):
            print("Auto-selecting Vertex AI for LLM processing")
            return call_gemini_vertex(prompt, system)
        else:
            print("No LLM providers available, using simple fallback")
            return call_simple_fallback(prompt, system)

def build_gemini_prompt_for_invoice(text: str) -> str:
    """Build prompt for invoice processing"""
    prompt = (
        "You are an assistant that extracts structured fields from documents. "
        "Extract fields as JSON only. If field is missing set to null. "
        "Fields: vendor_name, invoice_number, date, total_amount, currency, "
        "line_items (list of {description, qty, unit_price, total}).\n\n"
        f"Document text:\n{text}\n\nReturn only valid JSON."
    )
    return prompt
