import backend  # Configure Django before creating the WSGI handler.
from django.core.wsgi import get_wsgi_application

app = get_wsgi_application()
