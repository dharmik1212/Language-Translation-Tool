import http.server
import socketserver
import webbrowser
import threading
import sys
import time

PORT = 8000

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    """Simple HTTP request handler that logs requests to console in a cleaner format."""
    def log_message(self, format, *args):
        # Mute standard asset request logs (css, js) to keep terminal outputs tidy
        if any(ignored in args[0] for ignored in ['.css', '.js', '.png', '.ico', 'material-symbols']):
            return
        sys.stdout.write("%s - - [%s] %s\n" % (
            self.client_address[0],
            self.log_date_time_string(),
            format%args
        ))
 
def open_browser():
    """Wait for server to start, then open standard browser."""
    time.sleep(1.0)
    url = f"http://localhost:{PORT}"
    print(f"Opening app at {url} ...")
    webbrowser.open(url)

def run_server():
    # Enable address reuse to avoid port blockings on restarts
    socketserver.TCPServer.allow_reuse_address = True
    try:
        with socketserver.TCPServer(("", PORT), QuietHandler) as httpd:
            print("\n" + "="*50)
            print(f" OmniTranslate local server running at: http://localhost:{PORT}")
            print(" Press Ctrl+C in this terminal window to stop the server.")
            print("="*50 + "\n")
            httpd.serve_forever()
    except OSError as e:
        if e.errno == 98 or e.errno == 10048:
            print(f"\n[Error] Port {PORT} is already in use. The server might already be running.")
        else:
            print(f"\n[Error] Failed to start server: {e}")
    except KeyboardInterrupt:
        print("\nStopping OmniTranslate server. Goodbye!")
        sys.exit(0)

if __name__ == "__main__":
    # Launch browser thread asynchronously
    threading.Thread(target=open_browser, daemon=True).start()
    run_server()
