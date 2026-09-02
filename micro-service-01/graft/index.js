"use strict";

const RabbitMQService = require("../src/rabbit-service");

let svc;
function service() {
  if (!svc) {
    svc = new RabbitMQService("microService01", { skipConnect: true });
    console.log("[micro-service-01 pid=" + process.pid + "] RabbitMQService ready (receive state in this process)");
  }
  return svc;
}

class MicroService01Facade {
  static hostPid() {
    return process.pid;
  }

  static receiveMessage(msg) {
    console.log("[micro-service-01 pid=" + process.pid + "] receiveMessage(" + msg + ")");
    return service().handleIncoming(String(msg));
  }

  static lastReceived() {
    return service().lastReceived || "";
  }

  static receivedCount() {
    return service().receivedCount || 0;
  }
}

module.exports = { MicroService01Facade };
