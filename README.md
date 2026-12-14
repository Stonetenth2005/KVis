[![progress-banner](https://backend.codecrafters.io/progress/redis/1ecd043d-0a77-456d-a4e2-4fe7090eef50)](https://app.codecrafters.io/users/Stonetenth2005?r=2qF)

# KVis

A Redis clone: a toy Redis server written in plain Node.js (no dependencies), built for the
["Build Your Own Redis" challenge](https://codecrafters.io/challenges/redis) on CodeCrafters.

It listens on TCP port `6379`, speaks the Redis wire protocol (RESP2), and works
with the standard `redis-cli`.

## Supported commands

| Command | Example | Reply |
|---|---|---|
| `PING` | `PING` | `PONG` |
| `ECHO` | `ECHO hello` | `"hello"` |
| `SET` | `SET foo bar` | `OK` |
| `SET … PX` | `SET foo bar PX 100` | `OK` (key expires after 100 ms) |
| `GET` | `GET foo` | `"bar"`, or `(nil)` if missing or expired |

Command names and the `PX` option are case-insensitive.

## Running locally

Requires Node.js (the challenge uses Node 25).

```sh
./your_program.sh        # or: node app/main.js
```

Then, in another terminal:

```sh
redis-cli PING
redis-cli SET foo bar PX 1000
redis-cli GET foo        # "bar"
sleep 1
redis-cli GET foo        # (nil)
```

## How it works

All the code is in [`app/main.js`](app/main.js).

- **Networking:** a `net.createServer` TCP server. Every `data` event on a
  connection is treated as one command.
- **Parsing:** clients send commands as RESP arrays, for example
  `*2\r\n$4\r\nECHO\r\n$5\r\nhello\r\n`. `responseParser` splits on `\r\n` and
  returns the command name in uppercase. Arguments are read from fixed
  positions in the split message.
- **Encoding:** `encodeBulkString` builds RESP bulk strings
  (`$<len>\r\n<data>\r\n`) and returns `$-1\r\n` for null.
- **Storage:** an in-memory `Map` that maps each key to `{ value, expiresAt }`.
  `expiresAt` is `null` for keys without a deadline.
- **Expiry:** expiry is *lazy*. Nothing is deleted when the deadline passes;
  `GET` checks the deadline, and if it has passed, deletes the key and returns
  `(nil)`. Real Redis does this too, and also samples keys in the background to
  remove expired keys that nobody reads.

## Limitations

- One command per `data` event. Pipelined or split TCP messages aren't
  handled yet.
- `SET` supports only the `PX` option (not `EX`, `NX`, `XX`, …).
- Unknown commands get no reply.
- Data lives in memory only and is lost on restart.

## Submitting to CodeCrafters

```sh
codecrafters submit
```
