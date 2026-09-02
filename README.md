# rabbitmq-microservices
a simple micro services app with a rabbitmq implementation for comunnication bettween the micro services

- to run it, make a clone of this repo
- then in the root folder run docker-compose-build
- and then run docker-compose up -d
- this will run the micro services 01 and 02 in ports 4000 and 5000 respectively
- all you need to do is make a get request to localhost:4000 and localhost:5000 and the services will send messages to each others via rabbitmq


### Graftcode (min-diff)

RabbitMQ sendMessage / subscribeToQueue replaced by Graftcode WebSocket between the same two processes. Each service receive state stays in that service gg nodejs process.

```bash
./scripts/start-graft-nodes.sh   # ms01 gg on ws://127.0.0.1:21380/ws ; ms02 on :21390
./scripts/smoke-graft-min.sh     # Hypertube sender in a separate Node process
```
