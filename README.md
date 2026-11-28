# rabbitmq-microservices
a simple micro services app with a rabbitmq implementation for comunnication bettween the micro services

- to run it, make a clone of this repo
- then in the root folder run docker-compose-build
- and then run docker-compose up -d
- this will run the micro services 01 and 02 in ports 4000 and 5000 respectively
- all you need to do is make a get request to localhost:4000 and localhost:5000 and the services will send messages to each others via rabbitmq

## Graftcode version (same RabbitMQ, same queues)

This fork shows the same two services talking through RabbitMQ with [Graftcode](https://graftcode.com). RabbitMQ and the `microService01` / `microService02` queues stay as they are. Graftcode is free to use without an account. Only the Enterprise edition is paid.

- **Consumers:** in each service, [Graftcode Gateway](https://github.com/grft-dev/graftcode-gateway/releases) (`npm run graft`) hosts `graft/index.js`. Its official [RabbitMQ plugin](https://github.com/grft-dev/graftcode-extensions/releases) consumes the service's own queue and calls `receiveMessage(msg)`, which logs the message as the old `channel.consume` callback did. `rabbit-service.js` still connects and declares the queue.
- **Senders:** `sendMessage()` calls the other service's `receiveMessage(msg)` through the graft that `gg` generated (`@graft/npm-rabbitmq-micro-service-01` / `-02`) instead of `sendToQueue`. `GraftConfig.setConfig(...)` points the graft at `RABBIT_URL` and the other service's queue, so each call is a RabbitMQ message (request/reply).

Run it without Docker (RabbitMQ on `localhost`), in each `micro-service-0X/`:

1. `npm install` and put `libRabbitmqPlugin.so` from `rabbitmq-linux-x86_64.tar.gz` (graftcode-extensions release) in the folder.
2. `npm run graft`. `gg` prints `npm install --registry ... @graft/npm-rabbitmq-micro-service-0X@1.0.0`; install it in the other service (use `--@graft:registry=<that URL>` if npm should keep the public registry for other packages).
3. `LD_LIBRARY_PATH=$PWD node src/index.js`, then `curl localhost:5000` and `curl localhost:4000`. The messages show up in the `gg` logs.

Messages wait in a service's queue while its `gg` is down and are handled once it comes back. Diff vs upstream `43eaf6b` (`git diff --numstat`): code 4 files +36/−18 (each `rabbit-service.js` +8/−9, each `graft/index.js` +10); all files 12 files +95/−22. The `package-lock.json` files (lockfile v1) are left as they are; `npm install` adds `hypertube-binaries`.
