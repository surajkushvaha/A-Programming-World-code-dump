import sys
import json
from pathlib import Path

from .core.processor import process_file
from .server.flask_app import create_app

def cli_process(path: str):
    """CLI processing function"""
    result = process_file(path)
    print(json.dumps(result, indent=2))

def main():
    """Main entry point"""
    if len(sys.argv) > 1:
        # CLI mode
        file_path = sys.argv[1]
        if not Path(file_path).exists():
            print(f"Error: File '{file_path}' not found")
            sys.exit(1)
        cli_process(file_path)
    else:
        # Server mode
        app = create_app()
        print('Starting Flask server on http://127.0.0.1:5000')
        print('Web interface available at: http://127.0.0.1:5000/web')
        app.run(debug=True, host='0.0.0.0', port=5000)

if __name__ == '__main__':
    main()
