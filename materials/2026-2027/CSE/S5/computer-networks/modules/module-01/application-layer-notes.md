# Module 1 — Introduction and Application Layer

> **Demonstration material** — prepared as a sample for this portal. It is not an official VJCET or KTU learning resource.

## The layered model
| Layer | Example protocols | Unit of data |
|---|---|---|
| Application | HTTP, DNS, SMTP, FTP | Message |
| Transport | TCP, UDP | Segment |
| Network | IP | Datagram |
| Link | Ethernet, Wi-Fi | Frame |

## HTTP
- Request–response protocol running over TCP (port 80, or 443 with TLS).
- **Stateless**: the server keeps no memory of past requests; cookies add state.
- Common methods: `GET`, `POST`, `PUT`, `DELETE`.

## DNS
Translates host names (e.g. `example.org`) to IP addresses using a distributed,
hierarchical set of servers: **root → TLD → authoritative**. Results are cached.

## Email
- **SMTP** pushes mail between servers.
- **IMAP / POP3** let a client retrieve mail from its server.

## Peer-to-peer
Peers act as both clients and servers, so capacity grows as more peers join
(e.g. BitTorrent file distribution).

## Practice questions
1. Why is HTTP described as stateless? How do cookies help?
2. Trace a DNS lookup for `www.example.org` that misses every cache.
3. Compare client–server and P2P file distribution time for N peers.
