from flask import Flask, send_from_directory, jsonify, request
from pathlib import Path
from backend.config import DATA_DIR, BACKUP_DIR
from backend.storage.json_store import JSONStore
from backend.services.seed import initialise_store
from backend.routes.api import api
from backend.routes.exports import exports
from backend.middleware.security import install_security

PROJECT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = PROJECT_DIR / 'frontend'

def create_app(test_config=None):
    app = Flask(__name__, static_folder=None)
    app.config.from_object('backend.config')
    if test_config: app.config.update(test_config)
    app.extensions['store'] = JSONStore(Path(app.config.get('DATA_DIR', DATA_DIR)), Path(app.config.get('BACKUP_DIR', BACKUP_DIR)))
    initialise_store(app.extensions['store'])
    app.register_blueprint(api); app.register_blueprint(exports)
    install_security(app)
    @app.get('/')
    def home(): return send_from_directory(FRONTEND_DIR, 'index.html')
    @app.get('/<path:filename>')
    def static_files(filename):
        target = (FRONTEND_DIR / filename).resolve()
        if FRONTEND_DIR not in target.parents or not target.is_file(): return jsonify({'message':'Not found.'}), 404
        return send_from_directory(FRONTEND_DIR, filename)
    @app.errorhandler(413)
    def too_large(_): return jsonify({'message':'Request is too large.'}), 413
    @app.errorhandler(404)
    def not_found(_):
        if request.path.startswith('/api/'): return jsonify({'message':'API endpoint not found.'}), 404
        return jsonify({'message':'Page not found.'}), 404
    @app.errorhandler(500)
    def server_error(_):
        if request.path.startswith('/api/'): return jsonify({'message':'The request could not be completed. Please try again.'}), 500
        return 'An unexpected error occurred.', 500
    return app

app = create_app()
