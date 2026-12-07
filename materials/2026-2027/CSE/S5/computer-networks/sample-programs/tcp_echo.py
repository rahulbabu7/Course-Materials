# DEMONSTRATION MATERIAL — sample program for this portal.
# Not an official VJCET or KTU resource.
#
# A minimal TCP echo server and client using Python sockets.
# Run the server:  python tcp_echo.py server
# Run the client:  python tcp_echo.py client "hello"

import socket
import sys

HOST, PORT = "127.0.0.1", 5050


def run_server():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as srv:
        srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        srv.bind((HOST, PORT))
        srv.listen()
        print(f"Listening on {HOST}:{PORT}")
        while True:
            conn, addr = srv.accept()
            with conn:
                data = conn.recv(1024)
                print(f"{addr} sent: {data!r}")
                conn.sendall(data)  # echo it back


def run_client(message):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as cli:
        cli.connect((HOST, PORT))
        cli.sendall(message.encode())
        print("Server replied:", cli.recv(1024).decode())


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "server":
        run_server()
    else:
        run_client(sys.argv[2] if len(sys.argv) > 2 else "hello")
