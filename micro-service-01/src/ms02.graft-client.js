/**
 * Sender-side Graftcode call to remote micro-service-02 (Hypertube over WS).
 * Replaces amqplib sendMessage to queue microService02. Receive state lives only on ms02 gg.
 */
const { RuntimeBridge, WsConnectionData } = require("hypertube-nodejs-sdk");

class MicroService02GraftClient {
  constructor(host) {
    this.host =
      host ||
      process.env.MS02_GRAFT_HOST ||
      "ws://127.0.0.1:21390/ws";
    this.facade = null;
  }

  async facadeCtx() {
    if (!this.facade) {
      this.facade = await RuntimeBridge.webSocket(new WsConnectionData(this.host))
        .nodejs()
        .getType("MicroService02Facade")
        .execute();
    }
    return this.facade;
  }

  async hostPid() {
    const value = (await (await this.facadeCtx()).invokeStaticMethod("hostPid").execute()).getValue();
    return Number(value);
  }

  async receiveMessage(msg) {
    const value = (await (await this.facadeCtx())
      .invokeStaticMethod("receiveMessage", String(msg))
      .execute()).getValue();
    return String(value);
  }

  async lastReceived() {
    const value = (await (await this.facadeCtx()).invokeStaticMethod("lastReceived").execute()).getValue();
    return String(value);
  }

  async receivedCount() {
    const value = (await (await this.facadeCtx()).invokeStaticMethod("receivedCount").execute()).getValue();
    return Number(value);
  }
}

module.exports = MicroService02GraftClient;
