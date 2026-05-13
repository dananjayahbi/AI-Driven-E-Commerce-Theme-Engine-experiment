import logging

logger = logging.getLogger(__name__)


class RequestLoggingMiddleware:
    """Logs incoming API requests for observability."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        logger.debug(
            'Incoming request: %s %s',
            request.method,
            request.get_full_path(),
        )
        response = self.get_response(request)
        logger.debug(
            'Response: %s %s -> %s',
            request.method,
            request.get_full_path(),
            response.status_code,
        )
        return response
