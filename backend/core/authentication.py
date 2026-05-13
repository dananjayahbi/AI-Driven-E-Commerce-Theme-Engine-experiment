from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from django.conf import settings


class APIKeyAuthentication(BaseAuthentication):
    def authenticate(self, request):
        api_key = request.META.get('HTTP_X_API_KEY')
        if not api_key:
            return None
        expected_key = settings.MCP_SERVER_API_KEY
        if not expected_key or api_key != expected_key:
            raise AuthenticationFailed('Invalid API key')
        # Return a tuple of (user, auth) - use None for user since this is server-to-server
        return (None, api_key)
