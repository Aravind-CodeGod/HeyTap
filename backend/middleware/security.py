import secrets, time
from collections import defaultdict, deque
from flask import request, session, jsonify, current_app

class RateLimiter:
    def __init__(self): self.hits = defaultdict(deque)
    def allow(self, key, limit=12, window=60):
        now = time.monotonic(); q = self.hits[key]
        while q and now - q[0] > window: q.popleft()
        if len(q) >= limit: return False
        q.append(now); return True

def install_security(app):
    limiter = RateLimiter(); app.extensions['rate_limiter'] = limiter
    @app.before_request
    def security_checks():
        if request.method in ('POST','PUT','PATCH','DELETE'):
            token = request.headers.get('X-CSRF-Token', '')
            if not token or not secrets.compare_digest(token, session.get('csrf_token','')):
                return jsonify({'error':'csrf_failed','message':'Security token expired. Refresh the page and try again.'}), 403
        if request.endpoint in ('api.login','api.register','api.create_booking','api.cancel_booking','api.create_support_ticket'):
            if not limiter.allow(request.remote_addr or 'unknown', 10, 60):
                return jsonify({'message':'Too many attempts. Please wait a minute and try again.'}), 429

    @app.after_request
    def log_request(response):
        current_app.logger.info('request method=%s path=%s status=%s', request.method, request.path, response.status_code)
        return response
